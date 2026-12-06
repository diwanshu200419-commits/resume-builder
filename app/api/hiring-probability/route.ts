import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { canAccessHiringPredictor, getEffectivePlan } from "@/lib/plans";
import { evaluateATSV2 } from "@/lib/ats-v2";
import { checkDailyRateLimit } from "@/lib/rate-limit";
import { logAIUsage } from "@/lib/logging/ai-usage";

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;

  try {
    profile = await getProfile();
    const effectivePlan = getEffectivePlan(profile);
    const planAtTime = profile ? effectivePlan : "unauthenticated";

    if (!canAccessHiringPredictor(profile)) {
      const httpStatus = profile ? 403 : 401;
      await logAIUsage({
        userId: profile?.id || null,
        route: "/api/hiring-probability",
        requestType: "hiring_readiness",
        planAtTime,
        status: profile ? "blocked_plan" : "blocked_auth",
        httpStatus,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        {
          error: "Upgrade required",
          requiredPlan: "premium",
          message: "Hiring Probability Predictor requires a Premium or Career Pack plan.",
        },
        { status: httpStatus }
      );
    }

    const rateCheck = await checkDailyRateLimit(profile.id, effectivePlan);
    if (!rateCheck.success) {
      return NextResponse.json({ error: rateCheck.message }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const targetCompany = String(body.targetCompany || body.company || "Target Company").trim().slice(0, 120);
    const jobTitle = String(body.jobTitle || "Target Role").trim().slice(0, 120);
    const rawExp = Number.parseFloat(String(body.experienceYears ?? body.yearsExp ?? 3));
    const experienceYears = Number.isFinite(rawExp) ? Math.max(0, Math.min(40, rawExp)) : 3;
    const resumeSnippet = String(body.resumeSnippet || "").trim();
    const jobDescription = String(body.jobDescription || "").trim();

    let atsKeywordMatch = Number(body.atsScore || 75);
    let skillStackDensity = atsKeywordMatch;
    let formattingPrecision = 80;
    let experienceRelevance = Math.min(96, Math.round(58 + Math.min(experienceYears, 10) * 3.8));
    let strengths: string[] = [];
    let blockers: string[] = [];
    let actionPlan: string[] = [];

    if (resumeSnippet.length >= 20) {
      const ats = evaluateATSV2(resumeSnippet, jobDescription.length >= 15 ? jobDescription : undefined);
      atsKeywordMatch = Math.max(15, Math.min(98, Math.round(ats.keyword_match_score || ats.ats_score)));
      skillStackDensity = Math.max(15, Math.min(98, Math.round(ats.skills_match_score || ats.ats_score)));
      formattingPrecision = Math.max(25, Math.min(98, Math.round(ats.format_score || ats.readability_score || 75)));
      if (ats.score_breakdown?.experience?.max) {
        const expRatio = ats.score_breakdown.experience.score / ats.score_breakdown.experience.max;
        experienceRelevance = Math.max(25, Math.min(98, Math.round(expRatio * 70 + Math.min(experienceYears, 10) * 2.8)));
      }

      const matched = [...(ats.matched_must_haves || []), ...(ats.matched_preferred || [])].slice(0, 5);
      strengths = matched.length > 0
        ? [
            `Verified evidence for key requirements: ${matched.join(", ")}.`,
            `${experienceYears} years of experience factored into role seniority fit for ${jobTitle}.`,
          ]
        : [
            `Resume baseline structure evaluated against ${jobTitle} screening criteria.`,
          ];

      const missing = [...(ats.missing_must_haves || []), ...(ats.missing_keywords || []), ...(ats.missing_skills || [])].slice(0, 5);
      blockers = [
        ...(missing.length > 0 ? [`Missing high-signal terms in snippet: ${missing.join(", ")}.`] : []),
        ...(ats.weak_sections || []).slice(0, 2).map((s) => `Weak section signal: ${s}`),
        `Competitive applicant volume for ${jobTitle} at ${targetCompany}.`,
      ];

      actionPlan = (ats.priority_fixes || []).slice(0, 3).map((fix) => fix.recommendation);
      if (actionPlan.length === 0) {
        actionPlan = [
          "Run a full ATS Scan (/analyze) with your complete PDF/DOCX resume for deeper keyword extraction.",
          `Tailor quantified project metrics directly toward ${targetCompany}'s ${jobTitle} responsibilities.`,
        ];
      }
    } else {
      strengths = [`Baseline ${experienceYears} years experience calibrated for ${jobTitle}.`];
      blockers = [`Provide full resume bullets and job description for precise ATS keyword matching at ${targetCompany}.`];
      actionPlan = ["Paste your resume highlights and job description to generate a grounded ATS V2 callback audit."];
    }

    const isHighlySelective = /google|meta|openai|anthropic|stripe|netflix|amazon|apple|microsoft|uber/i.test(targetCompany);
    const selectivityAdjustment = isHighlySelective ? -0.35 : 0;

    // Logistic regression P = 1 / (1 + e^-(beta0 + beta1*S + beta2*E + adjustment))
    const compositeScore = Math.round(
      atsKeywordMatch * 0.35 +
      experienceRelevance * 0.25 +
      skillStackDensity * 0.25 +
      formattingPrecision * 0.15
    );
    const sTerm = (compositeScore - 50) * 0.055;
    const eTerm = Math.min(experienceYears, 10) * 0.18;
    const logit = -1.1 + sTerm + eTerm + selectivityAdjustment;
    const probability = Math.min(95, Math.max(15, Math.round((1 / (1 + Math.exp(-logit))) * 100)));

    const grade: "A+" | "A" | "B" | "C" | "D" =
      probability >= 85 ? "A+" : probability >= 72 ? "A" : probability >= 58 ? "B" : probability >= 42 ? "C" : "D";

    const interviewOdds =
      probability >= 78
        ? `High (${probability}% estimated shortlist likelihood)`
        : probability >= 55
        ? `Moderate (${probability}% estimated shortlist likelihood)`
        : `Low (${probability}% — optimize missing keywords first)`;

    const recruiterSentiment: "Extremely Bullish" | "Moderate Interest" | "Low Likelihood" =
      probability >= 78 ? "Extremely Bullish" : probability >= 55 ? "Moderate Interest" : "Low Likelihood";

    await logAIUsage({
      userId: profile.id,
      route: "/api/hiring-probability",
      requestType: "hiring_readiness",
      planAtTime,
      status: "success",
      httpStatus: 200,
      geminiModel: "ats-v2-logistic-regression",
      estimatedTokens: 0,
      latencyMs: Date.now() - startTime,
    });

    return NextResponse.json({
      success: true,
      company: targetCompany,
      probability,
      overallScore: probability,
      grade,
      interviewOdds,
      recruiterSentiment,
      breakdown: {
        atsKeywordMatch,
        experienceRelevance,
        skillStackDensity,
        formattingPrecision,
      },
      strengths,
      blockers,
      actionPlan,
      confidence: resumeSnippet.length >= 20 ? "High (ATS V2 + Logistic Regression)" : "Baseline Heuristic",
    });
  } catch (error: any) {
    await logAIUsage({
      userId: profile?.id || null,
      route: "/api/hiring-probability",
      requestType: "hiring_readiness",
      planAtTime: profile ? getEffectivePlan(profile) : "unknown",
      status: "error",
      httpStatus: 500,
      errorMessage: error?.message || "Internal error",
      latencyMs: Date.now() - startTime,
    });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
