import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { canAccessSalaryNegotiator, getEffectivePlan } from "@/lib/plans";
import { checkDailyRateLimit } from "@/lib/rate-limit";
import { logAIUsage } from "@/lib/logging/ai-usage";

function getRoleMultiplier(jobTitle: string): number {
  const t = jobTitle.toLowerCase();
  if (/principal|staff|architect|director|vp|head/.test(t)) return 1.45;
  if (/ai|ml|machine learning|llm|genai|deep learning/.test(t)) return 1.25;
  if (/senior|lead|manager|sr\.?/.test(t)) return 1.15;
  if (/intern|trainee|fresher|junior|entry/.test(t)) return 0.7;
  return 1.0;
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;

  try {
    profile = await getProfile();
    const effectivePlan = getEffectivePlan(profile);
    const planAtTime = profile ? effectivePlan : "unauthenticated";

    if (!canAccessSalaryNegotiator(profile)) {
      const httpStatus = profile ? 403 : 401;
      await logAIUsage({
        userId: profile?.id || null,
        route: "/api/salary-calculator",
        requestType: "salary_analysis",
        planAtTime,
        status: profile ? "blocked_plan" : "blocked_auth",
        httpStatus,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        {
          error: "Upgrade required",
          requiredPlan: "premium",
          message: "Salary Negotiator & Pay Benchmarks require a Premium or Career Pack plan.",
        },
        { status: httpStatus }
      );
    }

    const rateCheck = await checkDailyRateLimit(profile.id, effectivePlan);
    if (!rateCheck.success) {
      return NextResponse.json({ error: rateCheck.message }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const jobTitle = String(body.jobTitle || "Software Engineer").trim().slice(0, 120);
    const experience = String(body.experience || "3-5").trim();
    const location = String(body.location || "india").trim().toLowerCase();
    const currentCtc = String(body.currentCtc || "").trim().slice(0, 60);

    const expMultiplier =
      experience === "0-2" ? 1 : experience === "3-5" ? 1.6 : experience === "6-8" ? 2.4 : 3.5;
    const roleMultiplier = getRoleMultiplier(jobTitle);
    const combined = expMultiplier * roleMultiplier;

    const baseInr = Math.max(4, Math.round(8 * combined));
    const medianInr = Math.max(6, Math.round(14 * combined));
    const topInr = Math.max(9, Math.round(22 * combined));

    const isRemote = location === "remote";
    const p25 = isRemote ? `$${Math.round(baseInr * 4.5)}k` : `₹${baseInr} LPA`;
    const p50 = isRemote ? `$${Math.round(medianInr * 4.5)}k` : `₹${medianInr} LPA`;
    const p90 = isRemote ? `$${Math.round(topInr * 4.5)}k` : `₹${topInr} LPA`;
    const targetAsk = isRemote
      ? `$${Math.round(topInr * 4.5 * 0.9)}k / yr`
      : `₹${Math.round(topInr * 0.9)} LPA`;

    const currentOfferNote = currentCtc
      ? ` Keeping my current benchmark (${currentCtc}) in mind, I want to make sure the base compensation reflects market value.`
      : "";

    const script = `Hi [Recruiter Name],

Thank you so much for extending the offer for the ${jobTitle} position at [Company Name]. I'm genuinely excited about the team's roadmap and the opportunity to contribute.${currentOfferNote}

Based on ${experience} years of experience and current market benchmarks (${p50} median to ${p90} top-quartile) for ${jobTitle} roles, I would be thrilled to accept immediately if we can align base compensation around ${targetAsk}, or bridge the gap with a performance sign-on bonus.

Looking forward to your thoughts!

Best regards,
[Your Name]`;

    await logAIUsage({
      userId: profile.id,
      route: "/api/salary-calculator",
      requestType: "salary_analysis",
      planAtTime,
      status: "success",
      httpStatus: 200,
      geminiModel: "salary-heuristics-engine",
      estimatedTokens: 0,
      latencyMs: Date.now() - startTime,
    });

    return NextResponse.json({
      success: true,
      jobTitle,
      currency: isRemote ? "$" : "₹",
      symbol: isRemote ? "USD" : "LPA",
      p25,
      p50,
      p90,
      suggestedCounter: targetAsk,
      script,
      tips: [
        "Never state your current salary first during initial HR screening calls.",
        "Highlight competing offers or high ATS resume alignment score to increase leverage.",
        "Ask for a joining/sign-on bonus or accelerated review cycle if base salary band is capped.",
      ],
      disclaimer: "Salary ranges are heuristic estimations based on role seniority, experience multipliers, and regional market bands.",
    });
  } catch (error: any) {
    await logAIUsage({
      userId: profile?.id || null,
      route: "/api/salary-calculator",
      requestType: "salary_analysis",
      planAtTime: profile ? getEffectivePlan(profile) : "unknown",
      status: "error",
      httpStatus: 500,
      errorMessage: error?.message || "Internal error",
      latencyMs: Date.now() - startTime,
    });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
