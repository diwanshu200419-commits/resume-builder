import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { canAccessBrandingStudio, getEffectivePlan } from "@/lib/plans";
import { checkDailyRateLimit } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildLinkedinSystemInstruction, buildLinkedinUserPrompt } from "@/lib/ai/linkedin/prompts";
import { linkedinOptimizationSchema } from "@/lib/ai/linkedin/linkedin-schema";
import { getKeywordsForRole, scoreLinkedInProfile } from "@/lib/ai/linkedin/linkedin-score";
import { findCategoryForRole } from "@/lib/ai/linkedin/role-taxonomy";
import { logAiUsage } from "@/lib/admin/logger";
import { logAIUsage } from "@/lib/logging/ai-usage";

export const dynamic = "force-dynamic";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;

  try {
    // 1. Auth & Server-Side Plan Gating
    profile = await getProfile();
    const effectivePlan = getEffectivePlan(profile);
    const planAtTime = profile ? effectivePlan : "unauthenticated";

    if (!profile) {
      await logAIUsage({
        userId: null,
        route: "/api/branding-studio",
        requestType: "linkedin_branding",
        planAtTime: "unauthenticated",
        status: "blocked_auth",
        httpStatus: 401,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: "Unauthorized: Authentication required" }, { status: 401 });
    }

    if (!canAccessBrandingStudio(profile)) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/branding-studio",
        requestType: "linkedin_branding",
        planAtTime,
        status: "blocked_plan",
        httpStatus: 403,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        {
          error: "Upgrade required",
          requiredPlan: "pro",
          message: "LinkedIn Branding Studio V2 requires a Pro, Premium, or Career Pack plan.",
        },
        { status: 403 }
      );
    }

    const rateCheck = await checkDailyRateLimit(profile.id, effectivePlan);
    if (!rateCheck.success) {
      return NextResponse.json({ error: rateCheck.message }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const {
      targetRole = "Software Engineer",
      industry,
      experienceLevel = "1–3 years",
      currentRole,
      targetLocation,
      targetCompanies,
      employmentType,
      skills = [],
      achievements,
      education,
      certifications,
      projects,
      currentHeadline,
      currentAbout,
      resumeText,
      targetJobDescription,
      tone = "Professional",
    } = body;

    if (!targetRole.trim()) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/branding-studio",
        requestType: "linkedin_branding",
        planAtTime,
        status: "error",
        httpStatus: 400,
        errorMessage: "Target Role is required",
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: "Target Role is required" }, { status: 400 });
    }

    // 2. Pure Deterministic Mathematical Scoring (0ms, 0 AI tokens, 100% reproducible)
    const deterministicScore = scoreLinkedInProfile({
      targetRole,
      industry,
      experienceLevel,
      currentHeadline,
      currentAbout,
      skills: Array.isArray(skills) ? skills : [skills],
      achievements,
      education,
      certifications,
      projects,
      targetLocation,
      targetCompanies,
    });

    // 3. Build AI Prompts for text generation ONLY
    const systemInstruction = buildLinkedinSystemInstruction();
    const userPrompt = buildLinkedinUserPrompt({
      targetRole,
      industry,
      experienceLevel,
      currentRole,
      targetLocation,
      targetCompanies,
      employmentType,
      skills: Array.isArray(skills) ? skills : [skills],
      achievements,
      education,
      certifications,
      projects,
      currentHeadline,
      currentAbout,
      resumeText,
      targetJobDescription,
      tone,
    });

    let optimizationResult: any = null;

    if (apiKey) {
      try {
        const model = genAI.getGenerativeModel({
          model: "gemini-3.8-flash",
          generationConfig: { responseMimeType: "application/json" },
        });

        const response = await model.generateContent([
          { text: systemInstruction },
          { text: userPrompt },
        ]);

        const rawText = response.response.text();
        const parsedJson = JSON.parse(rawText);

        // Validate structure with Zod schema
        const validated = linkedinOptimizationSchema.safeParse(parsedJson);

        if (validated.success) {
          optimizationResult = validated.data;
        } else {
          console.warn("[Branding Studio API] Zod validation fallback:", validated.error.flatten());
          optimizationResult = parsedJson;
        }
      } catch (geminiErr: any) {
        console.error("[Branding Studio API] Gemini call error:", geminiErr);
      }
    }

    // High availability fallback response if Gemini is unavailable or rate limited
    if (!optimizationResult || !optimizationResult.headlines) {
      optimizationResult = generateHighAvailabilityFallback({
        targetRole,
        industry,
        experienceLevel,
        skills: Array.isArray(skills) ? skills : [],
        currentHeadline,
        deterministicScore,
      });
    }

    // ALWAYS enforce the deterministic mathematical score over any AI-hallucinated score
    optimizationResult.profileScore = {
      total: deterministicScore.total,
      headline: deterministicScore.headline,
      about: deterministicScore.about,
      keywords: deterministicScore.keywords,
      experience: deterministicScore.experience,
      skills: deterministicScore.skills,
      completeness: deterministicScore.completeness,
      discoverability: deterministicScore.discoverability,
      scoreExplanation: deterministicScore.scoreExplanation,
      breakdown: deterministicScore.breakdown,
    };

    const latencyMs = Date.now() - startTime;

    // 4. Log AI Usage & Costs
    await logAIUsage({
      userId: profile.id,
      route: "/api/branding-studio",
      requestType: "linkedin_branding",
      planAtTime,
      status: "success",
      httpStatus: 200,
      geminiModel: "gemini-3.8-flash",
      estimatedTokens: 1500,
      latencyMs,
    });

    // 5. Save to Database History (`linkedin_optimizations` table)
    try {
      const supabase = await createServiceClient();
      await supabase.from("linkedin_optimizations").insert({
        user_id: profile.id,
        target_role: targetRole,
        industry: industry || "General",
        experience_level: experienceLevel,
        score: deterministicScore.total,
        output_json: optimizationResult,
        created_at: new Date().toISOString(),
      });
    } catch (dbErr) {
      console.warn("[Branding Studio API] Failed to save history entry:", dbErr);
    }

    return NextResponse.json({
      success: true,
      optimization: optimizationResult,
    });
  } catch (error: any) {
    console.error("[Branding Studio API Error]:", error);
    await logAIUsage({
      userId: profile?.id || null,
      route: "/api/branding-studio",
      requestType: "linkedin_branding",
      planAtTime: profile?.plan || "unknown",
      status: "error",
      httpStatus: 500,
      errorMessage: error?.message || "Internal error",
      latencyMs: Date.now() - startTime,
    });
    return NextResponse.json({ error: error?.message || "Internal server error" }, { status: 500 });
  }
}

function generateHighAvailabilityFallback(params: {
  targetRole: string;
  industry?: string;
  experienceLevel: string;
  skills: string[];
  currentHeadline?: string;
  deterministicScore?: any;
}) {
  const roleTitle = params.targetRole || "Professional";
  const matchedCat = findCategoryForRole(roleTitle, params.industry);
  const resolvedIndustry = params.industry?.trim() || matchedCat?.category || "Global Professional";
  const roleKeywords = getKeywordsForRole(roleTitle, resolvedIndustry);
  const userSkills = params.skills.filter(Boolean);
  const effectiveSkills = userSkills.length > 0 ? userSkills : roleKeywords.slice(0, 4);
  const skillList = effectiveSkills.slice(0, 4).join(" • ");
  const isTechOrData = matchedCat?.category === "Technology" || matchedCat?.category === "Data & AI";

  const defaultScore = params.deterministicScore || {
    total: 75,
    headline: 15,
    about: 15,
    keywords: 15,
    experience: 12,
    skills: 8,
    completeness: 7,
    discoverability: 3,
    scoreExplanation: "Your profile has strong core positioning. Aligning keywords with target recruiter searches will boost discoverability.",
  };

  const recommendedGaps = roleKeywords.filter(
    (k) => !effectiveSkills.some((u) => u.toLowerCase() === k.toLowerCase())
  );

  return {
    profileScore: defaultScore,
    roleAnalysis: {
      targetRole: roleTitle,
      industry: resolvedIndustry,
      experienceLevel: params.experienceLevel,
      isFresherMode: params.experienceLevel.includes("Student") || params.experienceLevel.includes("Fresher"),
      isCareerSwitchMode: false,
    },
    headlineAnalysis: {
      currentHeadline: params.currentHeadline || null,
      currentHeadlineScore: params.currentHeadline ? 60 : null,
      identifiedWeaknesses: ["Missing specific role positioning", "Needs top recruiter search keywords"],
      improvedHeadline: `${roleTitle} | ${skillList} | Delivering High-Impact Results`,
      whyBetterExplanation: "Includes target role title upfront, lists core verified skills, and establishes value outcome.",
    },
    headlines: [
      {
        type: "Recruiter Search",
        text: `${roleTitle} | ${skillList} | ${resolvedIndustry}`,
        reason: "Optimized for LinkedIn Recruiter search keyword algorithms.",
      },
      {
        type: "Value-Driven",
        text: `${roleTitle} • Driving Measurable Outcomes via ${effectiveSkills[0] || roleKeywords[0]}`,
        reason: "Focuses on direct business and stakeholder impact.",
      },
      {
        type: "Technical / Domain",
        text: `${roleTitle} Specialist | ${skillList}`,
        reason: "Clean domain focus for specialized hiring managers.",
      },
      {
        type: "Clean Professional",
        text: `${roleTitle} (${resolvedIndustry}) | ${skillList}`,
        reason: "Minimalist, executive-ready presentation.",
      },
      {
        type: "Aspirational / Growth",
        text: `Advancing ${resolvedIndustry} Excellence as a ${roleTitle} | ${skillList}`,
        reason: "Forward-looking positioning for ambitious roles.",
      },
    ],
    aboutVersions: {
      recruiterOptimized: `I am a ${roleTitle} specializing in ${skillList} within ${resolvedIndustry}. I focus on turning complex operational and stakeholder challenges into reliable, measurable outcomes.\n\nCore Strengths:\n• ${skillList}\n\nOpen to ${roleTitle} opportunities and strategic collaborations.`,
      humanPersonal: `Driven by a commitment to solving real-world problems as a ${roleTitle} in ${resolvedIndustry}. My work centers on ${skillList}, continuous improvement, and cross-functional collaboration.`,
      conciseProfessional: `${roleTitle} with hands-on expertise in ${skillList}. Proven focus on quality delivery, stakeholder alignment, and measurable operational results.`,
    },
    experienceBullets: [
      {
        originalText: "Worked on core team projects and responsibilities.",
        optimizedBullet: `Collaborated cross-functionally to execute key ${roleTitle} deliverables leveraging ${effectiveSkills[0] || roleKeywords[0]} and structured quality standards.`,
        improvementReason: "Replaced passive phrasing with strong action verbs and explicit domain context.",
        addedVerifiedMetric: false,
      },
    ],
    keywords: {
      matchedVerifiedSkills: userSkills.length > 0 ? userSkills : effectiveSkills,
      partiallyRepresented: ["Cross-Functional Collaboration", "Operational Excellence"],
      recommendedToDevelop: recommendedGaps.slice(0, 4).length > 0 ? recommendedGaps.slice(0, 4) : roleKeywords.slice(0, 3),
    },
    skillsStrategy: {
      top5MustPin: (userSkills.length >= 5 ? userSkills : [...userSkills, ...roleKeywords]).slice(0, 5),
      coreSkills: [roleTitle, ...roleKeywords.slice(0, 3)],
      toolsAndPlatforms: isTechOrData
        ? ["Git", "SQL", "Cloud Platforms", "Issue Trackers"]
        : ["Excel / Analytics", "CRM / Domain Software", "Reporting Dashboards", "Collaboration Suites"],
      domainKnowledge: [resolvedIndustry, ...roleKeywords.slice(2, 5)],
      recommendedSkillsToLearn: recommendedGaps.slice(0, 3).length > 0 ? recommendedGaps.slice(0, 3) : roleKeywords.slice(0, 3),
    },
    recruiterSearchKeywords: {
      primaryRoleKeywords: [roleTitle, resolvedIndustry, ...roleKeywords.slice(0, 2)],
      secondaryKeywords: roleKeywords.slice(2, 5),
      placementGuidance: "Place primary keywords in your Headline, opening lines of About, and Skills section.",
    },
    profileAssets: {
      bannerTextIdea: `${roleTitle.toUpperCase()} • ${skillList.toUpperCase()}`,
      featuredSectionRecommendations: isTechOrData
        ? ["Pin live project demo or GitHub repository", "Feature quantified engineering case study", "Add verified domain certification"]
        : [`Feature flagship ${resolvedIndustry} case study or portfolio PDF`, "Highlight measurable project or audit outcome", "Add relevant license or professional certification"],
      recruiterRealityCheckRoast: "Recruiters scan profiles in 6 seconds. Place your exact target role title and top domain keywords right in the first 60 characters of your headline!",
    },
    actionPlan: [
      {
        stepNumber: 1,
        title: "Update LinkedIn Headline",
        impact: "HIGH",
        instruction: "Copy the Recruiter Search Headline to instantly improve search discoverability.",
      },
      {
        stepNumber: 2,
        title: "Revamp About Section",
        impact: "HIGH",
        instruction: "Paste the Recruiter-Optimized About section and include natural domain keywords plus a clear contact CTA.",
      },
      {
        stepNumber: 3,
        title: "Pin Top 5 Skills",
        impact: "MEDIUM",
        instruction: "Reorder your LinkedIn Skills section so recruiters see your top 5 relevant skills first.",
      },
    ],
  };
}
