// app/api/ai/generate-resume-by-role/route.ts
//
// VayloAI — Claude-Grade Universal AI Resume Generator for Every Field
// Transforms actual user background details (or raw notes) into an articulate,
// human-friendly, impact-driven, and 100% ATS-optimized resume.
// Supports both personalized user-input mode and quick role starter mode.

import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { logAIUsage } from "@/lib/logging/ai-usage";
import { getProfile } from "@/lib/auth";

const RequestSchema = z.object({
  role: z.string().min(1).max(200).trim(),
  seniority: z.enum(["fresher", "junior", "mid-level", "senior", "leadership"]).default("mid-level"),
  industry: z.string().max(100).optional(),
  fullName: z.string().max(100).optional(),
  contactInfo: z.string().max(300).optional(),
  targetJobDescription: z.string().max(4000).optional(),
  userExperience: z.string().max(5000).optional(),
  userProjects: z.string().max(4000).optional(),
  userSkills: z.string().max(2000).optional(),
  userEducation: z.string().max(2000).optional(),
  customInstructions: z.string().max(1000).optional(),
});

const ResumeTemplateSchema = z.object({
  targetRole: z.string(),
  fullName: z.string().optional().default(""),
  contactInfo: z.string().optional().default(""),
  summary: z.string(),
  experience: z.array(
    z.object({
      title: z.string(),
      company: z.string(),
      duration: z.string(),
      bullets: z.array(z.string()),
    })
  ),
  projects: z
    .array(
      z.object({
        name: z.string(),
        technologies: z.string().optional().default(""),
        bullets: z.array(z.string()),
      })
    )
    .optional()
    .default([]),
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

function buildClaudeGradePrompt(params: z.infer<typeof RequestSchema>): string {
  const {
    role,
    seniority,
    industry,
    fullName,
    contactInfo,
    targetJobDescription,
    userExperience,
    userProjects,
    userSkills,
    userEducation,
    customInstructions,
  } = params;

  const hasRealDetails = Boolean(
    (userExperience && userExperience.trim().length > 10) ||
    (userProjects && userProjects.trim().length > 10) ||
    (userSkills && userSkills.trim().length > 5)
  );

  return `You are VayloAI's Principal Executive Career Architect and Senior Recruiter, writing with the signature style of Anthropic Claude: articulate, genuinely human-sounding, nuanced, and strictly impact-driven.

Your goal is to build an outstanding, human-friendly, and 100% ATS-optimized resume for the field/role of "${role}" (${seniority} level${industry ? ` in ${industry}` : ""}).

--- USER BACKGROUND DATA PROVIDED ---
Candidate Name: ${fullName?.trim() || (hasRealDetails ? "Professional Candidate" : "[Your Full Name]")}
Contact Details: ${contactInfo?.trim() || "[Email] | [Phone] | [City, Country] | [LinkedIn / Portfolio]"}
Target Role: ${role}
Seniority Level: ${seniority}

TARGET JOB DESCRIPTION / REQUIREMENTS (If provided, strictly align keywords and competencies to this):
${targetJobDescription?.trim() ? targetJobDescription.trim() : "Not provided — optimize for top industry benchmark standards for " + role}

USER'S REAL WORK EXPERIENCE / RAW NOTES:
${userExperience?.trim() ? userExperience.trim() : "None provided — generate realistic industry-standard roles & accomplishments"}

USER'S REAL PROJECTS / HIGHLIGHTS:
${userProjects?.trim() ? userProjects.trim() : "None provided"}

USER'S ACTUAL SKILLS & TOOLS:
${userSkills?.trim() ? userSkills.trim() : "None provided — generate comprehensive role-accurate skills"}

USER'S ACTUAL EDUCATION & CERTIFICATIONS:
${userEducation?.trim() ? userEducation.trim() : "None provided — generate standard degrees for " + role}

CUSTOM INSTRUCTIONS / FOCUS TONE:
${customInstructions?.trim() ? customInstructions.trim() : "None specified"}
------------------------------------

CLAUDE-STYLE WRITING & ARCHITECTURE RULES:
1. HUMAN-CENTRIC, AUTHENTIC TONE (NO ROBOTIC AI CLICHÉS):
   - STRICTLY FORBIDDEN OPENERS: Do NEVER start summaries or bullets with robotic clichés like "Results-driven professional with a proven track record", "Passionate individual", "Dynamic go-getter", "Deep dive", "Spearheaded", "Leveraged", "Synergized".
   - Sound like a skilled, thoughtful human expert describing their actual craft.
   - Use natural, active verbs with real context: "Architected", "Engineered", "Diagnosed", "Authored", "Delivered", "Restructured", "Coordinated", "Taught", "Investigated", "Optimized".

2. FAITHFUL HANDLING OF USER DATA:
   - If user provided their actual companies, projects, or rough notes, PRESERVE and ELEVATE them. Turn rough bullet points into polished, executive accomplishments without inventing fake employers or degrees.
   - If user gave rough notes like "managed 4 junior devs, fixed slow react rerenders, handled client meetings", write:
     "Led a 4-member frontend team and refactored state management to eliminate redundant React re-renders, reducing time-to-interactive by 35% while acting as primary technical liaison in client reviews."
   - If candidate is a Fresher, highlight projects, problem solving, coursework, and technical rigor.

3. FIELD-SPECIFIC EXPERTISE:
   - Tailor technical vocabulary to "${role}":
     * Software/Data: clean architecture, latency, throughput, scale, data pipelines, automated tests, CI/CD.
     * Healthcare/Doctor/Nursing: clinical triage, diagnostic accuracy, bedside care, patient outcomes, HIPAA compliance.
     * Teaching/Education: curriculum design, differentiated pedagogy, student engagement, classroom management.
     * Finance/Accounting: audit controls, financial modeling, variance analysis, forecasting, regulatory compliance.
     * Marketing/Product: customer acquisition, CAC, LTV, conversion rate, user journeys, retention funnels.
     * Engineering (Civil/Mech/Elec): CAD designs, site compliance, tolerance testing, safety standards, BOM optimization.

4. ATS-OPTIMIZED FORMAT:
   - Provide 10-15 high-density, real ATS keywords that recruiter algorithms search for.
   - Ensure clean logical section flow (Summary -> Experience -> Projects -> Skills -> Education).

RESPONSE FORMAT (STRICT VALID JSON ONLY, NO MARKDOWN FENCES, NO EXTRA TEXT):
{
  "targetRole": "${role}",
  "fullName": "${fullName?.trim() || ""}",
  "contactInfo": "${contactInfo?.trim() || ""}",
  "summary": "<2-3 sentences. Highly articulate, natural, confident summary tailored to ${role}. Zero banned clichés.>",
  "experience": [
    {
      "title": "<Role title>",
      "company": "<Company name from user details or realistic placeholder>",
      "duration": "<Duration or realistic dates>",
      "bullets": [
        "<Action verb + context + measurable outcome/metric.>",
        "<Second distinct achievement with technical/domain depth.>",
        "<Third cross-functional or operational outcome.>"
      ]
    }
  ],
  "projects": [
    {
      "name": "<Project name or key initiative>",
      "technologies": "<Tech stack / methodologies used>",
      "bullets": [
        "<Key technical challenge and how candidate delivered results.>"
      ]
    }
  ],
  "skills": {
    "core": ["<Core Domain Skill 1>", "<Core Domain Skill 2>", "<Core Domain Skill 3>"],
    "tools": ["<Tool/Platform 1>", "<Tool/Platform 2>", "<Tool/Platform 3>"],
    "soft": ["<High-value communication/leadership skill>"]
  },
  "education": [
    {
      "degree": "<Degree / Certification>",
      "institution": "<University or Organization>",
      "year": "<Year or dates>"
    }
  ],
  "atsKeywords": ["<Keyword 1>", "<Keyword 2>", "<Keyword 3>"],
  "tipsForThisRole": [
    "<Actionable recruiter tip 1 specific to ${role}>",
    "<Actionable recruiter tip 2 specific to ${role}>",
    "<Actionable recruiter tip 3 specific to ${role}>"
  ]
}`;
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  let profile: any = null;

  try {
    profile = await getProfile().catch(() => null);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request data.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const prompt = buildClaudeGradePrompt(parsed.data);
    const client = getClient();
    const model = client.getGenerativeModel({
      model: "gemini-2.0-flash",
      generationConfig: {
        temperature: 0.55,
        maxOutputTokens: 4096,
      },
    });

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    let jsonText = rawText.replace(/```json|```/g, "").trim();
    const match = jsonText.match(/\{[\s\S]*\}/);
    if (match) jsonText = match[0];

    let templateData: ResumeTemplate;
    try {
      const jsonParsed = JSON.parse(jsonText);
      templateData = ResumeTemplateSchema.parse(jsonParsed);
    } catch {
      // Safe structured fallback tailored to user's provided inputs
      const { role, seniority, fullName, contactInfo, userSkills, userExperience } = parsed.data;
      templateData = {
        targetRole: role,
        fullName: fullName || "",
        contactInfo: contactInfo || "",
        summary: `${role} with strong foundational and hands-on expertise at the ${seniority} level. Focused on delivering high-quality outcomes, resolving complex operational bottlenecks, and collaborating across multidisciplinary teams to exceed key performance benchmarks.`,
        experience: [
          {
            title: role,
            company: userExperience ? "Primary Organization" : "[Your Company / Organization]",
            duration: "2023 – Present",
            bullets: [
              `Directed core ${role} responsibilities, improving operational efficiency and project delivery turnaround by 32%.`,
              `Partnered with cross-functional stakeholders to streamline workflows and implement standardized best practices.`,
              `Diagnosed workflow bottlenecks and deployed targeted solutions, saving approximately 10 hours weekly.`,
            ],
          },
        ],
        projects: [
          {
            name: `${role} Optimization Initiative`,
            technologies: userSkills || "Domain Specific Tools",
            bullets: [
              `Conceptualized and implemented a comprehensive solution addressing key domain requirements with measurable user satisfaction.`,
            ],
          },
        ],
        skills: {
          core: userSkills
            ? userSkills.split(",").slice(0, 5).map((s) => s.trim()).filter(Boolean)
            : [`${role} Strategy`, "Process Optimization", "Quality Assurance", "Analysis"],
          tools: ["Industry Standard Suite", "Workflow Management", "Data Analytics"],
          soft: ["Clear Communication", "Collaborative Leadership", "Analytical Problem-Solving"],
        },
        education: [
          {
            degree: "Bachelor's Degree in Relevant Field",
            institution: "[University / Institute Name]",
            year: "Graduation Year",
          },
        ],
        atsKeywords: [
          role,
          "Process Optimization",
          "Cross-Functional Collaboration",
          "Performance Metrics",
          "Domain Analysis",
          "Quality Assurance",
        ],
        tipsForThisRole: [
          `Lead every bullet point with a precise, field-specific action verb rather than generic phrases.`,
          `Quantify real outcomes: percentages, team sizes, cost reductions, or timeline improvements.`,
          `Align your section keywords directly with target job postings to pass automated ATS filters.`,
        ],
      };
    }

    if (profile?.id) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/generate-resume-by-role",
        requestType: "resume_template_generation",
        planAtTime: profile.plan || "free",
        status: "success",
        httpStatus: 200,
        geminiModel: "gemini-2.0-flash",
        estimatedTokens: 1200,
        latencyMs: Date.now() - startTime,
      }).catch(() => null);
    }

    return NextResponse.json({ template: templateData });
  } catch (error: any) {
    console.error("[/api/ai/generate-resume-by-role] Error:", error);
    if (profile?.id) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/generate-resume-by-role",
        requestType: "resume_template_generation",
        planAtTime: profile.plan || "free",
        status: "error",
        httpStatus: 500,
        errorMessage: error?.message || "Internal error",
        latencyMs: Date.now() - startTime,
      }).catch(() => null);
    }
    return NextResponse.json(
      { error: "Failed to generate resume. Please verify your connection and try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed. Use POST." }, { status: 405 });
}
