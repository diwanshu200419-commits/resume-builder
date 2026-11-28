// app/api/ai/generate-resume-by-role/route.ts
//
// VayloAI — AI Resume Generator by Role
// Accepts any role/field typed by the user and returns a fully drafted,
// ATS-optimised resume template via Gemini, with real structured output.
// No fabrication — clearly marked as TEMPLATE placeholders for the user to fill.

import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { logAIUsage } from "@/lib/logging/ai-usage";
import { getProfile } from "@/lib/auth";

const RequestSchema = z.object({
  role: z.string().min(1).max(200).trim(),
  seniority: z.enum(["fresher", "junior", "mid-level", "senior", "leadership"]).default("mid-level"),
  industry: z.string().max(100).optional(),
});

const ResumeTemplateSchema = z.object({
  targetRole: z.string(),
  summary: z.string(),
  experience: z.array(
    z.object({
      title: z.string(),
      company: z.string(),
      duration: z.string(),
      bullets: z.array(z.string()),
    })
  ),
  skills: z.object({
    core: z.array(z.string()),
    tools: z.array(z.string()),
    soft: z.array(z.string()),
  }),
  education: z.array(
    z.object({
      degree: z.string(),
      institution: z.string(),
      year: z.string(),
    })
  ),
  atsKeywords: z.array(z.string()),
  tipsForThisRole: z.array(z.string()),
});

export type ResumeTemplate = z.infer<typeof ResumeTemplateSchema>;

let genAI: GoogleGenerativeAI | null = null;
function getClient() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY || "";
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

function buildPrompt(role: string, seniority: string, industry?: string): string {
  const industryHint = industry ? ` in the ${industry} industry` : "";
  return `You are VayloAI's AI Resume Generator. A user has typed the role: "${role}"${industryHint}.

Your job: Generate a complete, professional, ATS-optimised RESUME TEMPLATE for a ${seniority} ${role}${industryHint}.

CRITICAL RULES:
1. This is a TEMPLATE — use realistic but clearly placeholder values like "[Your Company Name]", "[Month Year – Month Year]", "[University Name]", "[City, Country]". Never invent real companies or people.
2. Summary: 2-3 sentences. MUST be specific to the ${role} role. No banned openers: "Results-driven", "Passionate", "Dedicated", "Dynamic".
3. Experience: 2 experience entries, 3-4 bullets each. Bullets must follow Google X-Y-Z format where possible: "Accomplished X as measured by Y, by doing Z." Use realistic placeholder metrics like "[X]%" or "[N] users".
4. Skills: Split into core (domain-specific hard skills), tools (software/platforms), soft (interpersonal). All skills must be real and relevant to ${role}.
5. ATS keywords: 10-15 real, high-value ATS keywords recruiters search for in ${role} postings.
6. Tips: 3-5 role-specific, actionable resume writing tips specific to this exact role${industryHint}.
7. Education: 1-2 entries. Use realistic degree names typical for this field.
8. The entire output must be useful immediately — the user should be able to open this template, fill in their real details, and score well on ATS.

RESPONSE FORMAT (strict valid JSON only, no markdown fences):
{
  "targetRole": "${role}",
  "summary": "<2-3 sentences. Specific to ${role}. No banned phrases.>",
  "experience": [
    {
      "title": "${role}",
      "company": "[Your Company Name]",
      "duration": "[Month Year] – [Month Year]",
      "bullets": [
        "<Strong action verb + what you did + metric/outcome. Use [X]% or [N] as placeholder metrics.>",
        "<Second bullet — different verb and angle than first.>",
        "<Third bullet — collaborative or cross-functional impact.>"
      ]
    },
    {
      "title": "<Junior or related ${role} title for earlier role>",
      "company": "[Previous Company Name]",
      "duration": "[Month Year] – [Month Year]",
      "bullets": [
        "<Earlier role bullet 1>",
        "<Earlier role bullet 2>",
        "<Earlier role bullet 3>"
      ]
    }
  ],
  "skills": {
    "core": ["<Core hard skill 1 for ${role}>", "<Core hard skill 2>", "<Core hard skill 3>", "<4>", "<5>"],
    "tools": ["<Tool/software/platform 1>", "<2>", "<3>", "<4>"],
    "soft": ["<Soft skill relevant to ${role}>", "<2>", "<3>"]
  },
  "education": [
    {
      "degree": "<Typical degree for ${role}>",
      "institution": "[University Name]",
      "year": "[Graduation Year]"
    }
  ],
  "atsKeywords": ["<Keyword 1>", "<Keyword 2>", "<Keyword 3>", "<4>", "<5>", "<6>", "<7>", "<8>", "<9>", "<10>"],
  "tipsForThisRole": [
    "<Tip 1 — specific, actionable, role-specific>",
    "<Tip 2>",
    "<Tip 3>"
  ]
}`;
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;

  try {
    profile = await getProfile();
    // This endpoint is accessible to all authenticated users (including free tier)
    if (!profile) {
      return NextResponse.json({ error: "Please log in to generate a resume." }, { status: 401 });
    }

    let body: unknown;
    try { body = await req.json(); } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request.", details: parsed.error.flatten() }, { status: 400 });
    }

    const { role, seniority, industry } = parsed.data;
    const prompt = buildPrompt(role, seniority, industry);

    const client = getClient();
    const model = client.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: { temperature: 0.5, maxOutputTokens: 3000 },
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    let jsonText = rawText.replace(/```json|```/g, "").trim();
    const match = jsonText.match(/\{[\s\S]*\}/);
    if (match) jsonText = match[0];

    let templateData: ResumeTemplate;
    try {
      const parsed = JSON.parse(jsonText);
      templateData = ResumeTemplateSchema.parse(parsed);
    } catch {
      // Safe structured fallback if JSON parse fails
      templateData = {
        targetRole: role,
        summary: `${role} at ${seniority} level with proven experience delivering results in a professional environment. Skilled in core ${role} responsibilities, cross-functional collaboration, and continuous improvement. [Add 1 specific achievement here.]`,
        experience: [
          {
            title: role,
            company: "[Your Company Name]",
            duration: "[Month Year] – Present",
            bullets: [
              `Executed core ${role} responsibilities with measurable impact, achieving [X]% improvement in [key metric].`,
              `Collaborated with cross-functional teams to deliver [project/initiative], contributing to [outcome].`,
              `Identified and resolved [problem area], reducing [issue] by [N]% within [timeframe].`,
            ],
          },
        ],
        skills: {
          core: [`${role} Core Skill 1`, `${role} Core Skill 2`, "Analytical Thinking", "Project Management", "Reporting"],
          tools: ["Microsoft Office Suite", "Industry-specific platform (add yours)", "Data Analysis Tools"],
          soft: ["Communication", "Teamwork", "Problem Solving"],
        },
        education: [{ degree: "Bachelor's Degree (relevant to your field)", institution: "[University Name]", year: "[Year]" }],
        atsKeywords: [`${role}`, "Team Collaboration", "Performance Metrics", "Strategic Planning", "Stakeholder Communication"],
        tipsForThisRole: [
          `Use action verbs specific to ${role} at the start of every bullet point.`,
          "Quantify every achievement with real metrics — percentages, numbers, time saved, revenue generated.",
          "Tailor your resume keywords to exactly match the job description you are applying for.",
        ],
      };
    }

    await logAIUsage({
      userId: profile.id,
      route: "/api/ai/generate-resume-by-role",
      requestType: "resume_template_generation",
      planAtTime: profile.plan || "free",
      status: "success",
      httpStatus: 200,
      geminiModel: "gemini-2.0-flash",
      estimatedTokens: 800,
      latencyMs: Date.now() - startTime,
    });

    return NextResponse.json({ template: templateData });
  } catch (error: any) {
    console.error("[/api/ai/generate-resume-by-role] Error:", error);
    await logAIUsage({
      userId: profile?.id || null,
      route: "/api/ai/generate-resume-by-role",
      requestType: "resume_template_generation",
      planAtTime: profile?.plan || "unknown",
      status: "error",
      httpStatus: 500,
      errorMessage: error?.message || "Internal error",
      latencyMs: Date.now() - startTime,
    });
    return NextResponse.json({ error: "Failed to generate resume. Please try again." }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed." }, { status: 405 });
}
