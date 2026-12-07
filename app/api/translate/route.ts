import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { canAccessTranslator, getEffectivePlan } from "@/lib/plans";
import { checkDailyRateLimit } from "@/lib/rate-limit";
import { logAIUsage } from "@/lib/logging/ai-usage";
import { GoogleGenerativeAI } from "@google/generative-ai";

const TRANSLATION_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;

  try {
    profile = await getProfile();
    const effectivePlan = getEffectivePlan(profile);
    const planAtTime = profile ? effectivePlan : "unauthenticated";

    if (!canAccessTranslator(profile)) {
      const httpStatus = profile ? 403 : 401;
      await logAIUsage({
        userId: profile?.id || null,
        route: "/api/translate",
        requestType: "translate",
        planAtTime,
        status: profile ? "blocked_plan" : "blocked_auth",
        httpStatus,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        {
          error: "Upgrade required",
          requiredPlan: "pro",
          message: "Multi-Language Resume Translator requires a Pro, Premium, or Career Pack plan.",
        },
        { status: httpStatus }
      );
    }

    const rateCheck = await checkDailyRateLimit(profile.id, effectivePlan);
    if (!rateCheck.success) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/translate",
        requestType: "translate",
        planAtTime,
        status: "blocked_rate_limit",
        httpStatus: 429,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: rateCheck.message }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const targetLanguage = String(body.targetLanguage || "German").trim().slice(0, 80);
    const resumeText = String(body.resumeText || "").trim();

    if (resumeText.length < 10) {
      return NextResponse.json(
        { error: "Please provide at least 10 characters of resume text to translate." },
        { status: 400 }
      );
    }
    if (resumeText.length > 15000) {
      return NextResponse.json(
        { error: "Resume text exceeds maximum length of 15,000 characters." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY || "";
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI translation service is temporarily unavailable." },
        { status: 503 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const prompt = `You are a professional technical resume translator and localization expert.
Translate the following resume content accurately into ${targetLanguage}.

Rules:
1. Preserve all numbers, dates, percentages, company names, URLs, and standard technical acronyms (e.g., React, TypeScript, AWS, SQL, API, CI/CD).
2. Maintain clean bullet-point formatting and section structure.
3. Use natural, recruiter-standard professional terminology for ${targetLanguage}.
4. Output ONLY the translated resume text without markdown code fences or extra commentary.

RESUME CONTENT:
${resumeText}`;

    let translatedText = "";
    let usedModel = TRANSLATION_MODELS[0];

    for (const modelName of TRANSLATION_MODELS) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const text = result.response.text().trim();
        if (text) {
          translatedText = text;
          usedModel = modelName;
          break;
        }
      } catch (modelErr) {
        console.warn(`[translate] Model ${modelName} failed:`, modelErr);
      }
    }

    if (!translatedText) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/translate",
        requestType: "translate",
        planAtTime,
        status: "error",
        httpStatus: 502,
        errorMessage: "All translation models failed",
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        { error: "Translation engine failed. Please try again in a moment." },
        { status: 502 }
      );
    }

    await logAIUsage({
      userId: profile.id,
      route: "/api/translate",
      requestType: "translate",
      planAtTime,
      status: "success",
      httpStatus: 200,
      geminiModel: usedModel,
      estimatedTokens: Math.max(100, Math.round((resumeText.length + translatedText.length) / 4)),
      latencyMs: Date.now() - startTime,
    });

    return NextResponse.json({
      success: true,
      targetLanguage,
      translatedText,
    });
  } catch (error: any) {
    await logAIUsage({
      userId: profile?.id || null,
      route: "/api/translate",
      requestType: "translate",
      planAtTime: profile ? getEffectivePlan(profile) : "unknown",
      status: "error",
      httpStatus: 500,
      errorMessage: error?.message || "Internal error",
      latencyMs: Date.now() - startTime,
    });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
