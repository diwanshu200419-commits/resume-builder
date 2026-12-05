import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { upgradeUserPlan } from "@/lib/upgrade-user-plan";
import { createNotification } from "@/lib/notifications";
import Razorpay from "razorpay";
import crypto from "crypto";

const EXPECTED_PRICES: Record<string, number> = {
  pro: 99,
  premium: 299,
  career_pack: 499,
};

function normalizePlan(raw: string | undefined | null): "pro" | "premium" | "career_pack" | null {
  const cleaned = String(raw || "").toLowerCase().trim().replace("-", "_");
  if (cleaned === "career" || cleaned === "career_pack") return "career_pack";
  if (cleaned === "pro" || cleaned === "premium") return cleaned;
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const profile = await getProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = body;

    // Validate required fields
    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing required fields: razorpay_payment_id, razorpay_order_id, razorpay_signature" },
        { status: 400 }
      );
    }

    const razorpayKeyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
    const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!razorpayKeyId || !razorpaySecret) {
      console.warn("[Razorpay Verify] Razorpay keys not configured — endpoint disabled.");
      return NextResponse.json(
        { error: "Razorpay payment verification is not currently active." },
        { status: 503 }
      );
    }

    // 1. Constant-time HMAC-SHA256 signature verification
    const generatedSignature = crypto
      .createHmac("sha256", razorpaySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuffer = Buffer.from(String(razorpay_signature), "utf8");
    const expectedBuffer = Buffer.from(generatedSignature, "utf8");
    if (
      sigBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      console.error("[Razorpay Verify] Signature mismatch — payment rejected.");
      return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
    }

    // 2. Fetch authoritative Order & Payment from Razorpay (never trust client-supplied plan/amount)
    const razorpay = new Razorpay({ key_id: razorpayKeyId, key_secret: razorpaySecret });
    const [order, payment] = await Promise.all([
      razorpay.orders.fetch(String(razorpay_order_id)),
      razorpay.payments.fetch(String(razorpay_payment_id)),
    ]);

    if (!order || !payment || payment.order_id !== order.id) {
      return NextResponse.json({ error: "Payment does not match Razorpay order" }, { status: 400 });
    }

    if (payment.status !== "captured" && payment.status !== "authorized") {
      return NextResponse.json(
        { error: `Payment is not completed (status: ${payment.status})` },
        { status: 400 }
      );
    }

    // Verify order ownership against authenticated user
    const orderNotes = (order.notes || {}) as Record<string, string>;
    if (orderNotes.userId && String(orderNotes.userId) !== profile.id) {
      console.error("[Razorpay Verify] Order userId mismatch — possible cross-account replay.");
      return NextResponse.json({ error: "Order does not belong to current user" }, { status: 403 });
    }

    // Derive authoritative plan & paid amount from Razorpay order
    const plan = normalizePlan(orderNotes.plan);
    if (!plan) {
      console.error("[Razorpay Verify] Invalid or missing authoritative plan in order notes:", orderNotes.plan);
      return NextResponse.json({ error: "Invalid plan metadata on payment order" }, { status: 400 });
    }

    const expectedPrice = EXPECTED_PRICES[plan];
    const paidAmountInr = Number(payment.amount || order.amount || 0) / 100;
    const appliedCouponCode = String(orderNotes.couponCode || orderNotes.coupon || "").trim();

    if (!appliedCouponCode && paidAmountInr < expectedPrice) {
      console.error(
        `[Razorpay Verify] Underpayment blocked: paid ₹${paidAmountInr} for ${plan} (expected ₹${expectedPrice})`
      );
      return NextResponse.json({ error: "Payment amount mismatch for selected plan" }, { status: 400 });
    }

    const supabase = await createServiceClient();

    // 3. Idempotency check
    const { data: existingPayment } = await supabase
      .from("payments")
      .select("id, status, plan")
      .eq("utr", razorpay_payment_id)
      .maybeSingle();

    if (existingPayment?.status === "completed") {
      return NextResponse.json({
        success: true,
        status: "already_processed",
        plan: existingPayment.plan || plan,
        paymentId: razorpay_payment_id,
      });
    }

    // 4. Persist authoritative payment records
    await supabase.from("payments").upsert({
      user_id: profile.id,
      utr: razorpay_payment_id,
      upi_ref: razorpay_order_id,
      plan,
      amount: paidAmountInr,
      currency: payment.currency || "INR",
      status: "completed",
      reviewed_at: new Date().toISOString(),
    });

    await supabase.from("payment_requests").upsert({
      user_id: profile.id,
      user_email: profile.email || "",
      customer_name: profile.full_name || "Customer",
      requested_plan: plan,
      amount_claimed: paidAmountInr,
      utr_number: razorpay_payment_id,
      status: "approved",
      reviewed_at: new Date().toISOString(),
      reviewed_by: "RAZORPAY_AUTO_CHECKOUT",
    });

    // 5. Grant authoritative server-side plan access
    await upgradeUserPlan(profile.id, plan, "razorpay", razorpay_payment_id);

    // 6. Atomically redeem server-recorded coupon if used
    if (appliedCouponCode) {
      try {
        const { redeemCouponAtomic } = await import("@/lib/coupons");
        const serverDiscount = Math.max(0, expectedPrice - paidAmountInr);
        await redeemCouponAtomic(
          appliedCouponCode,
          profile.id,
          profile.email || "",
          plan,
          serverDiscount
        );
      } catch (couponErr) {
        console.warn("[Razorpay Verify] Coupon redemption record error:", couponErr);
      }
    }

    // 7. In-app notification
    await createNotification({
      userId: profile.id,
      type: "payment_approved",
      title: `Payment Confirmed — ${plan.toUpperCase()} Unlocked! 🎉`,
      body: `Your Razorpay payment (ID: ${razorpay_payment_id}) was verified. All ${plan.toUpperCase()} features are now active!`,
      link: "/dashboard",
    });

    return NextResponse.json({
      success: true,
      status: "approved",
      plan,
      paymentId: razorpay_payment_id,
      message: `Success! Account upgraded to ${plan.toUpperCase()}. All features unlocked! 🎉`,
    });
  } catch (error: any) {
    console.error("[Razorpay Verify Error]:", error);
    return NextResponse.json({ error: "Failed to verify Razorpay payment" }, { status: 500 });
  }
}
