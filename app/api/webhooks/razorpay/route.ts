import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { upgradeUserPlan } from "@/lib/upgrade-user-plan";
import { createNotification } from "@/lib/notifications";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    // SECURITY: Webhook processing requires a configured secret.
    // Without it, forged webhooks could trigger plan upgrades.
    if (!webhookSecret) {
      console.warn("[Razorpay Webhook] RAZORPAY_WEBHOOK_SECRET not configured — all webhook events rejected.");
      return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
    }

    // 1. Signature Verification (always enforced when secret is set)
    if (!signature) {
      return NextResponse.json({ error: "Missing webhook signature" }, { status: 400 });
    }

    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const sigBuffer = Buffer.from(signature, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    if (
      sigBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
    ) {
      console.error("[Razorpay Webhook] Invalid HMAC signature.");
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;
    const payload = event.payload;

    const supabase = await createServiceClient();

    // 2. Event Dispatching
    if (eventType === "payment.captured" || eventType === "order.paid") {
      const paymentEntity = payload.payment?.entity || payload.order?.entity;
      const paymentId = paymentEntity.id;
      const notes = paymentEntity.notes || {};
      const userId = notes.userId;
      const rawPlan = (notes.plan || "pro").toLowerCase().replace("-", "_");
      const plan = rawPlan === "career" ? "career_pack" : rawPlan;
      const amount = paymentEntity.amount ? paymentEntity.amount / 100 : 99;
      const currency = paymentEntity.currency || "INR";

      if (!userId) {
        console.warn("[Razorpay Webhook] Missing userId in notes");
        return NextResponse.json({ received: true });
      }

      // Price Integrity Check
      const EXPECTED_PRICES: Record<string, number> = {
        pro: 99,
        premium: 299,
        career_pack: 499,
      };

      const expectedPrice = EXPECTED_PRICES[plan] || 99;
      const isCouponApplied = Boolean(notes.couponCode || notes.coupon);

      if (!isCouponApplied && amount < expectedPrice) {
        console.error(`[Razorpay Webhook Mismatch] Paid ₹${amount} for plan ${plan} (expected ₹${expectedPrice}). Entitlement rejected.`);
        return NextResponse.json({ error: "Amount mismatch for plan" }, { status: 400 });
      }

      // Idempotency Check: Check if paymentId already processed
      const { data: existingPayment } = await supabase
        .from("payments")
        .select("id, status")
        .eq("utr", paymentId)
        .maybeSingle();

      if (existingPayment && existingPayment.status === "completed") {
        console.log(`[Razorpay Webhook] Payment ${paymentId} already processed (Idempotent execution).`);
        return NextResponse.json({ received: true, status: "already_processed" });
      }

      // Record / Update Payment Record in DB
      await supabase.from("payments").upsert({
        user_id: userId,
        utr: paymentId,
        upi_ref: paymentEntity.order_id || paymentId,
        plan,
        amount,
        currency,
        status: "completed",
        reviewed_at: new Date().toISOString(),
      });

      // Record in canonical payment_requests table for billing history & admin metrics
      try {
        const { data: userProfile } = await supabase
          .from("profiles")
          .select("email, full_name")
          .eq("id", userId)
          .maybeSingle();

        await supabase.from("payment_requests").upsert({
          user_id: userId,
          user_email: userProfile?.email || notes.email || "customer@vayloai.online",
          customer_name: userProfile?.full_name || notes.name || "Customer",
          requested_plan: plan,
          amount_claimed: amount,
          utr_number: paymentId,
          status: "approved",
          reviewed_at: new Date().toISOString(),
          reviewed_by: "RAZORPAY_AUTO_WEBHOOK",
        });
      } catch (prErr) {
        console.warn("[Razorpay Webhook] payment_requests sync warning:", prErr);
      }

      // Grant Server-Side Database Entitlement
      await upgradeUserPlan(userId, plan, "razorpay_webhook", paymentId);

      // Send In-App Notification
      await createNotification({
        userId,
        type: "payment_approved",
        title: `Payment Confirmed — ${plan.toUpperCase()} Active! 🎉`,
        body: `Your payment of ${currency} ${amount} (Ref: ${paymentId}) was verified. All features are now unlocked!`,
        link: "/dashboard",
      });
    } else if (eventType === "payment.failed") {
      const paymentEntity = payload.payment?.entity;
      const paymentId = paymentEntity?.id;
      const userId = paymentEntity?.notes?.userId;

      if (userId && paymentId) {
        await supabase.from("payments").upsert({
          user_id: userId,
          utr: paymentId,
          status: "failed",
          reviewed_at: new Date().toISOString(),
        });
      }
    } else if (eventType === "subscription.cancelled" || eventType === "subscription.halted") {
      const subEntity = payload.subscription?.entity;
      const userId = subEntity?.notes?.userId;

      if (userId) {
        await supabase
          .from("profiles")
          .update({ subscription_status: "cancelled" })
          .eq("id", userId);
      }
    } else if (eventType === "refund.processed" || eventType === "refund.created") {
      const refundEntity = payload.refund?.entity;
      const paymentId = refundEntity?.payment_id;

      if (paymentId) {
        const { data: refundedPayment } = await supabase
          .from("payments")
          .select("user_id, plan")
          .eq("utr", paymentId)
          .maybeSingle();

        await supabase
          .from("payments")
          .update({ status: "refunded" })
          .eq("utr", paymentId);

        const targetUserId = refundedPayment?.user_id || refundEntity?.notes?.userId;
        if (targetUserId) {
          await supabase
            .from("profiles")
            .update({
              plan: "free",
              subscription_status: "refunded",
              expires_at: null,
              analyses_limit: 2,
            })
            .eq("id", targetUserId);

          await createNotification({
            userId: targetUserId,
            type: "payment_rejected",
            title: "Refund Processed — Plan Reverted to Free",
            body: `Your refund for payment ${paymentId} has been processed and paid plan access has been deactivated.`,
            link: "/pricing",
          });
        }
      }
    }

    return NextResponse.json({ received: true, event: eventType });
  } catch (error: any) {
    console.error("[Razorpay Webhook Error]:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
