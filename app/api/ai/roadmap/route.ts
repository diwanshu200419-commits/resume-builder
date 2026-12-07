import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { getEffectivePlan, canAccessCareerRoadmap } from "@/lib/plans";
import { generateCareerRoadmap } from "@/lib/gemini";
import { checkDailyRateLimit } from "@/lib/rate-limit";
import { logAIUsage } from "@/lib/logging/ai-usage";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const profile = await getProfile();
    const effectivePlan = getEffectivePlan(profile);
    return NextResponse.json({
      authenticated: Boolean(profile),
      effectivePlan,
      allowed: Boolean(profile && canAccessCareerRoadmap(profile)),
    });
  } catch {
    return NextResponse.json({ authenticated: false, effectivePlan: "free", allowed: false });
  }
}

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

    if (!canAccessCareerRoadmap(profile)) {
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

    const body = await request.json().catch(() => ({}));
    const currentSkills = typeof body?.currentSkills === "string" ? body.currentSkills.trim() : "";
    const targetRole = typeof body?.targetRole === "string" ? body.targetRole.trim() : "";
    const dreamCompany = typeof body?.dreamCompany === "string" ? body.dreamCompany.trim() : "";
    const experienceLevel = typeof body?.experienceLevel === "string" ? body.experienceLevel.trim() : "Entry Level";
    const field = typeof body?.field === "string" ? body.field.trim() : "auto";
    const goalFocus = typeof body?.goalFocus === "string" ? body.goalFocus.trim() : "Job Switch & Skill Mastery";
    const weeklyHours = typeof body?.weeklyHours === "string" ? body.weeklyHours.trim() : "10–15 hrs/week";

    if (!targetRole || targetRole.length < 2) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/roadmap",
        requestType: "career_roadmap",
        planAtTime,
        status: "error",
        httpStatus: 400,
        errorMessage: "Target role is required",
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: "Please enter a target role, profession, or exam." }, { status: 400 });
    }

    const roadmap = await generateCareerRoadmap(
      currentSkills || "Foundational role skills",
      targetRole,
      dreamCompany,
      experienceLevel || "Entry Level",
      { field, goalFocus, weeklyHours }
    );

    await logAIUsage({
      userId: profile.id,
      route: "/api/ai/roadmap",
      requestType: "career_roadmap",
      planAtTime,
      status: "success",
      httpStatus: 200,
      geminiModel: "gemini-3.8-flash",
      estimatedTokens: 1100,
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
