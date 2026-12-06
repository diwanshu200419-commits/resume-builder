import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { canAccessRecruiterSim, getEffectivePlan } from "@/lib/plans";
import { checkDailyRateLimit } from "@/lib/rate-limit";
import { parseResumeForSimulation, computeFixationPath, generateVerdict } from "@/lib/recruiter-sim/fixationModel";
import { logAIUsage } from "@/lib/logging/ai-usage";

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;

  try {
    profile = await getProfile();
    const effectivePlan = getEffectivePlan(profile);
    const planAtTime = profile ? effectivePlan : "unauthenticated";

    if (!canAccessRecruiterSim(profile)) {
      const httpStatus = profile ? 403 : 401;
      await logAIUsage({
        userId: profile?.id || null,
        route: "/api/recruiter-simulation",
        requestType: "recruiter_simulation",
        planAtTime,
        status: profile ? "blocked_plan" : "blocked_auth",
        httpStatus,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        {
          error: "Upgrade required",
          requiredPlan: "premium",
          message: "Recruiter 10-Second Eye-Screening Simulation requires a Premium or Career Pack plan.",
        },
        { status: httpStatus }
      );
    }

    const rateCheck = await checkDailyRateLimit(profile.id, effectivePlan);
    if (!rateCheck.success) {
      return NextResponse.json({ error: rateCheck.message }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const resumeText = String(body.resumeText || "").trim();

    if (!resumeText || resumeText.length < 30) {
      return NextResponse.json(
        { error: "Please provide at least 30 characters of resume text to simulate." },
        { status: 400 }
      );
    }

    const parsed = parseResumeForSimulation(resumeText);
    const zones = computeFixationPath(parsed);
    const verdict = generateVerdict(zones, parsed);

    await logAIUsage({
      userId: profile.id,
      route: "/api/recruiter-simulation",
      requestType: "recruiter_simulation",
      planAtTime,
      status: "success",
      httpStatus: 200,
      geminiModel: "recruiter-fixation-engine",
      estimatedTokens: 0,
      latencyMs: Date.now() - startTime,
    });

    return NextResponse.json({
      success: true,
      verdict: verdict.outcome === "shortlist_likely" ? "YES" : verdict.outcome === "borderline" ? "MAYBE" : "NO",
      outcome: verdict.outcome,
      score: verdict.score,
      parsed,
      zones,
      verdictDetails: verdict,
    });
  } catch (error: any) {
    await logAIUsage({
      userId: profile?.id || null,
      route: "/api/recruiter-simulation",
      requestType: "recruiter_simulation",
      planAtTime: profile ? getEffectivePlan(profile) : "unknown",
      status: "error",
      httpStatus: 500,
      errorMessage: error?.message || "Internal error",
      latencyMs: Date.now() - startTime,
    });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
