import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { getEffectivePlan } from "@/lib/plans";
import { generateCareerRoadmap } from "@/lib/gemini";
import { checkDailyRateLimit } from "@/lib/rate-limit";
import { logAIUsage } from "@/lib/logging/ai-usage";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;

  try {
    profile = await getProfile();
    const effectivePlan = getEffectivePlan(profile);
    const planAtTime = profile ? effectivePlan : "unauthenticated";

    if (!profile) {
      await logAIUsage({
        userId: null,
        route: "/api/ai/roadmap",
        requestType: "career_roadmap",
        planAtTime: "unauthenticated",
        status: "blocked_auth",
        httpStatus: 401,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (effectivePlan === "free") {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/roadmap",
        requestType: "career_roadmap",
        planAtTime,
        status: "blocked_plan",
        httpStatus: 403,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        {
          error: "AI Career Roadmap requires a Pro, Premium, or Career Pack plan.",
          requiredPlan: "pro",
        },
        { status: 403 }
      );
    }

    const rateCheck = await checkDailyRateLimit(profile.id, effectivePlan);
    if (!rateCheck.success) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/roadmap",
        requestType: "career_roadmap",
        planAtTime,
        status: "blocked_rate_limit",
        httpStatus: 429,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: rateCheck.message }, { status: 429 });
    }

    const { currentSkills, targetRole, dreamCompany, experienceLevel } = await request.json().catch(() => ({}));

    if (!targetRole || !dreamCompany) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/roadmap",
        requestType: "career_roadmap",
        planAtTime,
        status: "error",
        httpStatus: 400,
        errorMessage: "Target role and dream company are required",
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: "Target role and dream company are required" }, { status: 400 });
    }

    const roadmap = await generateCareerRoadmap(
      currentSkills || "Foundational role skills",
      targetRole,
      dreamCompany,
      experienceLevel || "Entry Level"
    );

    await logAIUsage({
      userId: profile.id,
      route: "/api/ai/roadmap",
      requestType: "career_roadmap",
      planAtTime,
      status: "success",
      httpStatus: 200,
      geminiModel: "gemini-2.0-flash",
      estimatedTokens: 900,
      latencyMs: Date.now() - startTime,
    });

    return NextResponse.json(roadmap);
  } catch (error: any) {
    console.error("Roadmap error:", error);
    await logAIUsage({
      userId: profile?.id || null,
      route: "/api/ai/roadmap",
      requestType: "career_roadmap",
      planAtTime: profile?.plan || "unknown",
      status: "error",
      httpStatus: 500,
      errorMessage: error?.message || "Internal error",
      latencyMs: Date.now() - startTime,
    });
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
