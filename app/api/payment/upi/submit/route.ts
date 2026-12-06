import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { createNotification } from "@/lib/notifications";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export async function POST(request: NextRequest) {
  try {
    const profile = await getProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const utr = String(formData.get("utr") || "").trim().replace(/\s+/g, "");
    const rawPlan = String(formData.get("plan") || "pro").toLowerCase().trim().replace("-", "_");
    const plan = rawPlan === "career" ? "career_pack" : rawPlan;
    if (!["pro", "premium", "career_pack"].includes(plan)) {
      return NextResponse.json({ error: "Invalid subscription plan requested" }, { status: 400 });
    }
    const customerName = String(formData.get("customerName") || profile.full_name || "Candidate").trim();
    const customerEmail = String(formData.get("customerEmail") || profile.email || "candidate@vayloai.online").trim();
    const customerPhone = String(formData.get("customerPhone") || "").trim();

    if (!utr || utr.length < 4) {
      return NextResponse.json(
        { error: "Please enter a valid 12-digit UPI UTR reference number" },
        { status: 400 }
      );
    }

    const supabase = await createServiceClient();

    const screenshot = formData.get("screenshot");
    let screenshotPath = null;

    if (screenshot instanceof File && screenshot.size > 0) {
      if (screenshot.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: "Screenshot must be under 5MB" }, { status: 400 });
      }
      if (!ALLOWED_TYPES.includes(screenshot.type)) {
        return NextResponse.json(
          { error: "Screenshot must be a JPG, PNG, or WEBP image" },
          { status: 400 }
        );
      }
      const ext = (screenshot.name.split(".").pop() || "jpg").toLowerCase();
      screenshotPath = `${profile.id}/${Date.now()}_utr.${ext}`;

      try {
        const arrayBuffer = await screenshot.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const { error: uploadError } = await supabase.storage
          .from("payment-proofs")
          .upload(screenshotPath, buffer, {
            contentType: screenshot.type,
            upsert: true,
          });

        if (uploadError) {
          console.error("[payment/upi/submit] Storage upload failed:", uploadError.message);
        }
      } catch (uploadErr) {
        console.error("[payment/upi/submit] Storage upload exception:", uploadErr);
      }
    }

    const amountClaimed = plan === "career_pack" ? 499 : plan === "premium" ? 299 : 99;

    // 1. Check for Duplicate UTR in canonical payment_requests table
    const { data: existingRequest } = await supabase
      .from("payment_requests")
      .select("id, status")
      .eq("utr_number", utr)
      .maybeSingle();

    if (existingRequest) {
      return NextResponse.json(
        { error: "This UPI UTR reference number has already been submitted or processed." },
        { status: 400 }
      );
    }

    // 2. Store Payment Submission in canonical payment_requests table
    const { error: dbError } = await supabase.from("payment_requests").insert({
      user_id: profile.id,
      user_email: customerEmail,
      customer_name: customerName,
      customer_phone: customerPhone,
      requested_plan: plan,
      amount_claimed: amountClaimed,
      utr_number: utr,
      screenshot_url: screenshotPath,
      status: "pending",
      created_at: new Date().toISOString(),
    });

    if (dbError) {
      console.error("[payment/upi/submit] payment_requests DB insert error:", dbError.message);
    }

    // Backward-compatibility mirror to payments table
    try {
      await supabase.from("payments").upsert({
        user_id: profile.id,
        utr,
        upi_ref: utr,
        plan,
        amount: amountClaimed,
        currency: "INR",
        status: "pending",
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        screenshot_url: screenshotPath,
        created_at: new Date().toISOString(),
      });
    } catch {}

    // 3. Dispatch In-App Notification
    await createNotification({
      userId: profile.id,
      type: "payment_pending",
      title: "Payment Submitted — Verification Pending",
      body: `Your payment of ₹${amountClaimed} (Ref: ${utr}) for ${plan.toUpperCase()} has been received and is being verified. Your plan will activate upon approval.`,
      link: "/dashboard",
    });

    return NextResponse.json({
      success: true,
      status: "pending",
      requested_plan: plan,
      utr_number: utr,
      message: "Payment submitted. Your payment is being verified. Please wait while our team confirms your transaction.",
    });
  } catch (error) {
    console.error("UPI submit error:", error);
    return NextResponse.json({ error: "Something went wrong, try again" }, { status: 500 });
  }
}
