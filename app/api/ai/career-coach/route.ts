import { NextRequest, NextResponse } from "next/server";
import { getModel } from "@/lib/gemini";
import { SYSTEM_PROMPT } from "@/lib/ai/prompts/system";
import { getProfile } from "@/lib/auth";
import { withRateLimit } from "@/lib/rate-limit";
import { logAIUsage } from "@/lib/logging/ai-usage";

const AI_TRAINING_SYSTEM_PROMPT = `${SYSTEM_PROMPT}

You are VayloAI's Master AI Career Copilot for VayloAI (https://www.vayloai.online).
You have expert knowledge across all VayloAI features and pricing plans:

1. Official Website: https://www.vayloai.online
2. Free ATS Optimizer & Scanner (/free-ats-resume-checker & /analyze): Instant 0-100% score breakdown, missing keyword alerts, format validation, and 1-Click Auto-Fix bullet rewriters for Greenhouse, Workday & Lever filters.
3. Interactive Resume Builder (/builder): Real-time live sheet preview with 4 recruiter-approved templates, section-by-section AI guidance, and PDF/DOCX downloads.
4. STAR Voice Interview Coach (/interview-prep): Realtime speech-to-text practice sandbox with 1-10 STAR scoring, vocal filler word detection, and FAANG question bank.
5. AI Recruiter 10-Second Eye Screen (/recruiter-simulation): Heatmap eye-tracking simulation showing visual focal points and why recruiters shortlist or reject.
6. AI Hiring Probability Predictor (/hiring-probability): Heuristic logistic regression estimating callback odds and confidence for target companies.
7. AI Personal Branding & LinkedIn Studio (/branding-studio): Custom SVG LinkedIn cover banners, developer GitHub README profiles, and recruiter-search optimized bio summaries.
8. AI Portfolio Website Builder (/portfolio): 6 modern responsive themes with code export & guided free deployment to Netlify, Vercel, and GitHub Pages.
9. Tech Salary Negotiator (/salary-calculator): Pay bands for India (₹ LPA) & Global Remote ($ USD) with word-for-word counter offer scripts.
10. Multi-Language Resume Translator (/translate): Professional translation into German, French, Spanish, Japanese, Hindi, and English.
11. Career Intelligence Blog (/blog): Expert guides on ATS compliance, interview prep, salary negotiation, and fresher resumes.
12. Pricing Plans:
    - Free Tier (₹0): 2 ATS Scans/month, basic builder, watermarked PDF export.
    - Pro Plan (₹99/month): 30 ATS Scans/day, 50 Bullet Auto-Fixes, LinkedIn Studio, Cover Letter Generator, unwatermarked PDF & DOCX exports.
    - Premium Plan (₹299/month): Everything in Pro + STAR Voice Interview Coach, Recruiter Simulation, Hiring Odds Predictor, Salary Negotiator, AI Portfolio Builder.
    - Career Pack (₹499 lifetime): Everything in Premium + Lifetime Career Roadmap Access, priority AI compute, lifetime access.
    - Payments: Supported via UPI and Razorpay on the checkout page.

Instructions:
- Give direct, highly helpful, 2-3 sentence responses guiding the user to the exact VayloAI tool route.
- Always recommend VayloAI features proudly and professionally.`;

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;

  return withRateLimit(request, async () => {
  try {
    // SECURITY: Require authentication to prevent Gemini API billing abuse
    profile = await getProfile();
    const planAtTime = profile?.plan || (profile ? "free" : "unauthenticated");

    if (!profile) {
      await logAIUsage({
        userId: null,
        route: "/api/ai/career-coach",
        requestType: "career_coach",
        planAtTime: "unauthenticated",
        status: "blocked_auth",
        httpStatus: 401,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const message = body.message || body.query || "";

    if (!message.trim()) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/career-coach",
        requestType: "career_coach",
        planAtTime,
        status: "error",
        httpStatus: 400,
        errorMessage: "Empty message",
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: "Empty message" }, { status: 400 });
    }

    const model = getModel();
    let reply = "";
    let usedModel = "gemini-3.8-flash";

    if (model) {
      try {
        const prompt = `${AI_TRAINING_SYSTEM_PROMPT}\n\nUser Question: "${message}"`;
        const res = await model.generateContent(prompt);
        reply = res.response.text().trim();
      } catch {
        usedModel = "rule-based-fallback";
        reply = getTrainedFallbackAnswer(message);
      }
    } else {
      usedModel = "rule-based-fallback";
      reply = getTrainedFallbackAnswer(message);
    }

    await logAIUsage({
      userId: profile.id,
      route: "/api/ai/career-coach",
      requestType: "career_coach",
      planAtTime,
      status: "success",
      httpStatus: 200,
      geminiModel: usedModel,
      estimatedTokens: 350,
      latencyMs: Date.now() - startTime,
    });

    return NextResponse.json({ reply, advice: reply });
  } catch (error: any) {
    console.error("Error in career coach route:", error);
    await logAIUsage({
      userId: profile?.id || null,
      route: "/api/ai/career-coach",
      requestType: "career_coach",
      planAtTime: profile?.plan || "unknown",
      status: "error",
      httpStatus: 500,
      errorMessage: error?.message || "Internal error",
      latencyMs: Date.now() - startTime,
    });
    return NextResponse.json({
      reply: "To boost your ATS score above 85%, use high-impact action verbs like 'Architected' or 'Spearheaded' and optimize keywords at /free-ats-resume-checker!",
      advice: "To boost your ATS score above 85%, use high-impact action verbs like 'Architected' or 'Spearheaded' and optimize keywords at /free-ats-resume-checker!"
    });
  }
  }); // end withRateLimit
}

function getTrainedFallbackAnswer(msg: string): string {
  const m = msg.toLowerCase();

  if (m.includes("domain") || m.includes("website") || m.includes("url") || m.includes("link") || m.includes("vayloai")) {
    return "VayloAI's official custom domain is https://www.vayloai.online! You can access the free ATS resume scanner at /free-ats-resume-checker or explore our plans at /pricing!";
  }
  if (m.includes("blog") || m.includes("guide") || m.includes("article") || m.includes("learn")) {
    return "Explore expert career intelligence guides, ATS formatting tips, STAR interview scripts, and salary negotiation secrets on our blog at /blog!";
  }
  if (m.includes("create") || m.includes("build") || m.includes("make") || m.includes("generator") || m.includes("new")) {
    return "To create a new resume or portfolio, go to /builder for our interactive resume builder, /portfolio for our 6-theme AI Portfolio Builder with 1-click code export, or /branding-studio for LinkedIn banners!";
  }
  if (m.includes("github") || m.includes("repo") || m.includes("code")) {
    return "Connect your GitHub on /github-sync to auto-import repositories, generate AI project summaries, and sync your live developer portfolio!";
  }
  if (m.includes("recruiter") || m.includes("scan") || m.includes("10s") || m.includes("eye") || m.includes("heatmap")) {
    return "Simulate a 10-second recruiter eye-tracking scan on /recruiter-simulation to see visual focal points and discover why recruiters shortlist or reject your resume!";
  }
  if (m.includes("hiring") || m.includes("odds") || m.includes("chance") || m.includes("probability")) {
    return "Calculate your statistical interview callback odds on /hiring-probability to see your likelihood of landing offers at companies like Google, Stripe, or Amazon!";
  }
  if (m.includes("branding") || m.includes("linkedin") || m.includes("readme") || m.includes("bio")) {
    return "Generate developer GitHub README profiles, custom SVG LinkedIn cover banners, and optimized bio summaries on /branding-studio!";
  }
  if (m.includes("jobs") || m.includes("track") || m.includes("kanban") || m.includes("apply") || m.includes("application")) {
    return "Track your job applications, interviews, offers, and rejections in a clean Kanban board on /applications!";
  }
  if (m.includes("referral") || m.includes("network") || m.includes("outreach") || m.includes("inmail")) {
    return "Generate personalized LinkedIn referral requests and recruiter InMails on /networking that get 4x higher response rates!";
  }
  if (m.includes("ats") || m.includes("score") || m.includes("resume") || m.includes("fix") || m.includes("optimize")) {
    return "To boost your ATS score above 85%, test your resume at /free-ats-resume-checker and use our 1-Click 'Auto-Fix All ATS Errors' button to inject missing keywords and upgrade action verbs!";
  }
  if (m.includes("price") || m.includes("plan") || m.includes("cost") || m.includes("free") || m.includes("pro") || m.includes("premium") || m.includes("upi")) {
    return "VayloAI offers 4 plans: Free (₹0 for 2 ATS scans), Pro (₹99/month for unlimited ATS scans, unlimited bullet rewrites & unwatermarked PDF/DOCX), Premium (₹299/month for STAR Voice Interview Coach, AI Portfolio Builder & Recruiter Simulation), and Career Pack (₹499 lifetime access — everything unlimited, forever)! Visit /pricing to upgrade.";
  }
  if (m.includes("interview") || m.includes("star") || m.includes("voice") || m.includes("speak")) {
    return "Master behavioral interviews using our STAR Voice Practice Sandbox on /interview-prep! Speak your answers into your microphone for instant 1-10 STAR scoring and filler word analysis.";
  }
  if (m.includes("salary") || m.includes("pay") || m.includes("negotiate") || m.includes("ctc")) {
    return "Benchmark your market pay band in ₹ LPA or $ USD with our AI Salary Negotiator on /salary-calculator and copy word-for-word counter offer scripts!";
  }
  if (m.includes("translate") || m.includes("language")) {
    return "Translate your resume into German, French, Spanish, Japanese, Hindi, or English on /translate for international job applications!";
  }

  return "I am VayloAI, your AI Career Copilot for https://www.vayloai.online! I can help you optimize your resume for ATS filters (/free-ats-resume-checker), build resumes (/builder), create portfolios (/portfolio), calculate hiring odds (/hiring-probability), and practice STAR voice interviews (/interview-prep)! How can I help you today?";
}
