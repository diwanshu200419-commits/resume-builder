import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { canAccessCoverLetter, canAccessBrandingStudio, canAutoFix, getEffectivePlan } from "@/lib/plans";
import { checkDailyRateLimit } from "@/lib/rate-limit";
import {
  generateCoverLetter,
  generateInterviewPrep,
  generateLinkedInSuggestions,
  optimizeBulletPoints,
} from "@/lib/gemini";
import { scoreCoverLetter } from "@/lib/ai/cover-letter/cover-letter-score";
import { logAIUsage } from "@/lib/logging/ai-usage";

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;
  let requestType = "unknown";

  try {
    profile = await getProfile();
    const body = await request.json().catch(() => ({}));
    const { analysisId, type, text } = body;
    requestType = type || "unknown";

    const effectivePlan = getEffectivePlan(profile);
    const planAtTime = profile ? effectivePlan : "unauthenticated";

    // type=improve — AI Bullet Rewriter — Pro+ (canAutoFix)
    if (type === "improve" && text) {
      if (!profile || !canAutoFix(profile)) {
        const httpStatus = profile ? 403 : 401;
        await logAIUsage({
          userId: profile?.id || null,
          route: "/api/optimize",
          requestType: "improve",
          planAtTime,
          status: profile ? "blocked_plan" : "blocked_auth",
          httpStatus,
          latencyMs: Date.now() - startTime,
        });
        return NextResponse.json(
          { error: "Auto-Fix Bullet Rewriter requires a Pro or higher plan." },
          { status: httpStatus }
        );
      }
      const improveRateCheck = await checkDailyRateLimit(profile.id, effectivePlan);
      if (!improveRateCheck.success) {
        return NextResponse.json({ error: improveRateCheck.message }, { status: 429 });
      }
      try {
        const optimizedText = await optimizeBulletPoints(text);
        await logAIUsage({
          userId: profile.id,
          route: "/api/optimize",
          requestType: "improve",
          planAtTime,
          status: "success",
          httpStatus: 200,
          geminiModel: "gemini-3.8-flash",
          estimatedTokens: 250,
          latencyMs: Date.now() - startTime,
        });
        return NextResponse.json({ optimizedText });
      } catch {
        const fallbackText = text
          .replace(/\bworked on\b/gi, "Executed and delivered")
          .replace(/\bhelped with\b/gi, "Collaborated on and streamlined")
          .replace(/\bresponsible for\b/gi, "Managed and owned")
          .replace(/\bhandled\b/gi, "Coordinated and resolved");
        await logAIUsage({
          userId: profile.id,
          route: "/api/optimize",
          requestType: "improve",
          planAtTime,
          status: "success",
          httpStatus: 200,
          geminiModel: "rule-based-fallback",
          estimatedTokens: 50,
          latencyMs: Date.now() - startTime,
        });
        return NextResponse.json({ optimizedText: fallbackText });
      }
    }

    // All other types require authentication
    if (!profile) {
      await logAIUsage({
        userId: null,
        route: "/api/optimize",
        requestType,
        planAtTime: "unauthenticated",
        status: "blocked_auth",
        httpStatus: 401,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        { error: "Authentication required. Please log in to use this feature." },
        { status: 401 }
      );
    }

    const rateCheck = await checkDailyRateLimit(profile.id, effectivePlan);
    if (!rateCheck.success) {
      return NextResponse.json({ error: rateCheck.message }, { status: 429 });
    }

    // type=cover-letter — Plan Gated: Pro+
    if (type === "cover-letter" && !canAccessCoverLetter(profile)) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/optimize",
        requestType: "cover-letter",
        planAtTime,
        status: "blocked_plan",
        httpStatus: 403,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        {
          error: "Upgrade required",
          requiredPlan: "pro",
          message: "AI Cover Letter Generator requires a Pro or Premium plan. Free tier: 0 cover letters.",
        },
        { status: 403 }
      );
    }

    // type=linkedin — Plan Gated: Pro+
    if (type === "linkedin" && !canAccessBrandingStudio(profile)) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/optimize",
        requestType: "linkedin",
        planAtTime,
        status: "blocked_plan",
        httpStatus: 403,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        {
          error: "Upgrade required",
          requiredPlan: "pro",
          message: "LinkedIn Profile Optimizer requires a Pro or Premium plan.",
        },
        { status: 403 }
      );
    }

    // type=interview — Plan Gated: Premium+
    if (type === "interview") {
      const isPremiumPlus = effectivePlan === "premium" || effectivePlan === "career_pack";
      if (!isPremiumPlus) {
        await logAIUsage({
          userId: profile.id,
          route: "/api/optimize",
          requestType: "interview",
          planAtTime,
          status: "blocked_plan",
          httpStatus: 403,
          latencyMs: Date.now() - startTime,
        });
        return NextResponse.json(
          {
            error: "Upgrade required",
            requiredPlan: "premium",
            message: "AI Interview Prep requires a Premium or Career Pack plan.",
          },
          { status: 403 }
        );
      }
    }

    let analysis: any = null;
    if (analysisId) {
      try {
        const supabase = await createClient();
        const { data } = await supabase
          .from("analyses")
          .select("*")
          .eq("id", analysisId)
          .eq("user_id", profile.id)
          .single();
        analysis = data;
      } catch {}

      if (!analysis) {
        try {
          const baseUrl =
            process.env.NEXT_PUBLIC_APP_URL ||
            (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
          const res = await fetch(`${baseUrl}/api/analyze?id=${analysisId}`, { cache: "no-store" });
          if (res.ok) {
            const json = await res.json();
            analysis = json.analysis;
          }
        } catch {}
      }
    }

    if (!analysis) {
      analysis = {
        job_title: "Target Role",
        optimized_resume_text: "",
        job_description: "Target position requirements and core domain competencies.",
      };
    }

    const roleName = analysis.job_title || "Target Role";
    const resumeText =
      analysis.optimized_resume_text || analysis.original_resume_text || "Experienced Professional";
    const jobDescription = analysis.job_description || `${roleName} role`;

    if (type === "cover-letter") {
      let coverLetter: string;
      let usedModel = "gemini-3.8-flash";
      try {
        coverLetter = await generateCoverLetter(resumeText, jobDescription);
      } catch {
        usedModel = "rule-based-fallback";
        coverLetter = `Dear Hiring Manager,\n\nI am writing to express my strong interest in the ${roleName} position at your organization. With a solid track record in this domain and measurable project outcomes, I am confident in my ability to contribute immediately.\n\nSincerely,\nCandidate`;
      }

      const qualityScore = scoreCoverLetter({
        coverLetterText: coverLetter,
        jobTitle: analysis.job_title,
        candidateSkills: Array.isArray(analysis.found_keywords) ? analysis.found_keywords : [],
        resumeText,
      });

      await logAIUsage({
        userId: profile.id,
        route: "/api/optimize",
        requestType: "cover-letter",
        planAtTime,
        status: "success",
        httpStatus: 200,
        geminiModel: usedModel,
        estimatedTokens: 650,
        latencyMs: Date.now() - startTime,
      });

      return NextResponse.json({ coverLetter, qualityScore });
    }

    if (type === "interview") {
      let interviewQuestions: any;
      let usedModel = "gemini-3.8-flash";
      try {
        interviewQuestions = await generateInterviewPrep(resumeText, jobDescription);
      } catch {
        usedModel = "rule-based-fallback";
        interviewQuestions = {
          hr_questions: [
            {
              question: `Tell me about yourself and your relevant experience for this ${roleName} role.`,
              suggested_answer:
                "Highlight your domain background, key measurable accomplishments, and why you are excited about this opportunity.",
              tip: "Keep your response focused on recent impact within 2 minutes.",
            },
            {
              question: `Why do you want to join our team as a ${roleName}?`,
              suggested_answer:
                "Connect your career goals with the organization's mission and the core responsibilities of this position.",
              tip: "Mention specific deliverables or initiatives aligned with the role.",
            },
          ],
          technical_questions: [
            {
              question: `How do you measure quality, efficiency, and success in your work as a ${roleName}?`,
              suggested_answer:
                "Walk through the key metrics, KPIs, and quality checks you track in day-to-day execution.",
              tip: "Use concrete metrics from past roles or projects.",
            },
            {
              question: `Describe a complex workflow or process in your ${roleName} work that you improved.`,
              suggested_answer:
                "Detail the bottleneck you identified, how you redesigned the workflow, and the measurable result.",
              tip: "Emphasize stakeholder alignment and before/after metrics.",
            },
          ],
          behavioral_questions: [
            {
              question:
                "Describe a high-pressure situation with conflicting priorities or tight deadlines. How did you resolve it?",
              suggested_answer:
                "SITUATION: Urgent deliverable with shifting requirements.\nTASK: Align stakeholders and deliver on time.\nACTION: Prioritized critical milestones, communicated clearly, and streamlined execution.\nRESULT: Delivered on schedule while maintaining quality standards.",
              tip: "Use the STAR method clearly: Situation, Task, Action, Result.",
            },
          ],
        };
      }

      await logAIUsage({
        userId: profile.id,
        route: "/api/optimize",
        requestType: "interview",
        planAtTime,
        status: "success",
        httpStatus: 200,
        geminiModel: usedModel,
        estimatedTokens: 800,
        latencyMs: Date.now() - startTime,
      });

      return NextResponse.json({ interviewQuestions });
    }

    if (type === "linkedin") {
      let linkedinSuggestions: any;
      let usedModel = "gemini-3.8-flash";
      try {
        linkedinSuggestions = await generateLinkedInSuggestions(
          resumeText,
          analysis.job_title || "Target Role"
        );
      } catch {
        usedModel = "rule-based-fallback";
        linkedinSuggestions = {
          headline: `${roleName} | Driving Measurable Impact & Operational Excellence`,
          about: `Focused ${roleName} experienced in delivering high-impact outcomes, cross-functional execution, and continuous improvement.`,
          skills: Array.isArray(analysis.found_keywords) && analysis.found_keywords.length > 0
            ? analysis.found_keywords.slice(0, 6)
            : ["Strategic Planning", "Stakeholder Management", "Process Optimization", "Analytics", "Communication"],
        };
      }

      await logAIUsage({
        userId: profile.id,
        route: "/api/optimize",
        requestType: "linkedin",
        planAtTime,
        status: "success",
        httpStatus: 200,
        geminiModel: usedModel,
        estimatedTokens: 400,
        latencyMs: Date.now() - startTime,
      });

      return NextResponse.json({ linkedinSuggestions });
    }

    await logAIUsage({
      userId: profile.id,
      route: "/api/optimize",
      requestType,
      planAtTime,
      status: "error",
      httpStatus: 400,
      errorMessage: "Invalid type",
      latencyMs: Date.now() - startTime,
    });

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error: any) {
    console.error("Error in optimize route:", error);
    await logAIUsage({
      userId: profile?.id || null,
      route: "/api/optimize",
      requestType,
      planAtTime: profile?.plan || "unknown",
      status: "error",
      httpStatus: 500,
      errorMessage: error?.message || "Internal error",
      latencyMs: Date.now() - startTime,
    });
    return NextResponse.json({ error: error?.message || "Something went wrong" }, { status: 500 });
  }
}
