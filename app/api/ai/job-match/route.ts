import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/auth";
import { canAccessPremium, getEffectivePlan } from "@/lib/plans";
import { checkDailyRateLimit } from "@/lib/rate-limit";
import { logAIUsage } from "@/lib/logging/ai-usage";
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(apiKey);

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
        route: "/api/ai/job-match",
        requestType: "job_match",
        planAtTime: "unauthenticated",
        status: "blocked_auth",
        httpStatus: 401,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!canAccessPremium(profile)) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/job-match",
        requestType: "job_match",
        planAtTime,
        status: "blocked_plan",
        httpStatus: 403,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json(
        {
          error: "AI Job Matcher requires a Premium or Career Pack subscription.",
          upgradeUrl: "/pricing",
          requiredPlan: "premium",
        },
        { status: 403 }
      );
    }

    const rateCheck = await checkDailyRateLimit(profile.id, effectivePlan);
    if (!rateCheck.success) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/job-match",
        requestType: "job_match",
        planAtTime,
        status: "blocked_rate_limit",
        httpStatus: 429,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ error: rateCheck.message }, { status: 429 });
    }

    const { resumeText, jobDescription, targetRole } = await request.json();

    if (!resumeText || !jobDescription) {
      return NextResponse.json({ error: "Resume text and job description are required" }, { status: 400 });
    }

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-3.8-flash" });
      const prompt = `You are a senior technical recruiter and talent acquisition lead.
Analyze how well this candidate's resume matches the target job description.

CANDIDATE RESUME:
${resumeText.slice(0, 10000)}

TARGET JOB DESCRIPTION:
${jobDescription.slice(0, 8000)}

${targetRole ? `TARGET ROLE: ${targetRole}` : ""}

Return ONLY valid JSON (no markdown fences, no extra text):
{
  "overall_match_score": <number 0-100>,
  "skills_match_score": <number 0-100>,
  "experience_match_score": <number 0-100>,
  "match_grade": "<A+ | A | B+ | B | C | D>",
  "matching_skills": ["skill1", "skill2", "skill3"],
  "missing_critical_skills": ["missing1", "missing2"],
  "keyword_gap": ["keyword1", "keyword2"],
  "strengths": ["strength 1", "strength 2"],
  "red_flags": ["potential concern 1 if any"],
  "actionable_recommendations": [
    "Specific actionable recommendation 1",
    "Specific actionable recommendation 2",
    "Specific actionable recommendation 3"
  ]
}`;

      const res = await model.generateContent(prompt);
      let text = res.response.text().trim();
      text = text.replace(/```json|```/g, "").trim();
      const match = text.match(/\{[\s\S]*\}/);
      if (match) text = match[0];
      
      const parsedData = JSON.parse(text);
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/job-match",
        requestType: "job_match",
        planAtTime,
        status: "success",
        httpStatus: 200,
        geminiModel: "gemini-3.8-flash",
        estimatedTokens: 600,
        latencyMs: Date.now() - startTime,
      });
      return NextResponse.json({ data: parsedData });
    } catch (aiError) {
      console.warn("AI generation failed for job match, using fallback analysis", aiError);
      
      // Smart Multi-Domain Fallback Match Calculation
      const jdLower = jobDescription.toLowerCase();
      const resumeLower = resumeText.toLowerCase();

      const multiDomainTerms = [
        "react", "node.js", "python", "javascript", "typescript", "sql", "aws", "docker", "agile", "git", "rest api", "ci/cd",
        "excel", "financial modeling", "accounting", "audit", "gst", "ifrs", "tally", "sap", "forecasting", "budgeting", "p&l",
        "seo", "sem", "google analytics", "hubspot", "copywriting", "campaign", "roas", "cac", "conversion",
        "salesforce", "crm", "b2b sales", "pipeline", "negotiation", "quota", "account management",
        "talent acquisition", "onboarding", "recruitment", "hris", "employee relations", "payroll",
        "supply chain", "logistics", "procurement", "inventory", "erp", "sla", "vendor management",
        "patient care", "clinical", "hipaa", "nursing", "triage", "emr",
        "curriculum", "pedagogy", "teaching", "compliance", "contract drafting", "autocad", "solidworks",
        "project management", "stakeholder management", "leadership", "communication",
      ];
      const matching = multiDomainTerms.filter((t) => jdLower.includes(t) && resumeLower.includes(t));
      const missing = multiDomainTerms.filter((t) => jdLower.includes(t) && !resumeLower.includes(t));

      const matchScore = Math.min(95, Math.max(45, Math.round((matching.length / Math.max(1, matching.length + missing.length)) * 100)));

      return NextResponse.json({
        data: {
          overall_match_score: matchScore,
          skills_match_score: Math.min(100, matchScore + 5),
          experience_match_score: Math.max(45, matchScore - 5),
          match_grade: matchScore > 80 ? "A" : matchScore > 70 ? "B+" : "B",
          matching_skills: matching.length > 0 ? matching.slice(0, 8) : ["Domain Experience", "Problem Solving", "Communication"],
          missing_critical_skills: missing.length > 0 ? missing.slice(0, 6) : ["Quantifiable KPI Outcomes"],
          keyword_gap: missing.length > 0 ? missing.slice(0, 5) : ["Role-Specific Keywords", "Measurable Impact"],
          strengths: ["Relevant foundational background", "Structured role responsibilities"],
          red_flags: ["Could quantify outcomes with clearer percentages, currency, or volume metrics"],
          actionable_recommendations: [
            "Mirror exact role skills and terminology from the job description inside your Experience and Skills sections.",
            "Reframe responsibilities into metric-backed achievements using numbers, percentages, or business impact.",
            "Align your professional summary headline directly with the target job title."
          ]
        }
      });
    }
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Internal Server Error" }, { status: 500 });
  }
}
