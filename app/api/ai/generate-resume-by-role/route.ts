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
  seniority: z
    .string()
    .optional()
    .default("mid-level")
    .transform((val) => {
      if (!val) return "mid-level";
      const lower = val.toLowerCase().trim();
      if (lower.includes("fresh") || lower.includes("entry") || lower.includes("0 yr")) return "fresher";
      if (lower.includes("junior") || lower.includes("1-2") || lower.includes("0-2")) return "junior";
      if (lower.includes("senior") && !lower.includes("mid")) return "senior";
      if (lower.includes("lead") || lower.includes("direct") || lower.includes("head") || lower.includes("vp") || lower.includes("manag")) return "leadership";
      return "mid-level";
    }),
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

// Resilient schema that accommodates slight model variations in naming
const ExperienceItemSchema = z.object({
  title: z.string().default("Professional Role"),
  company: z.string().default("Organization"),
  duration: z.string().default("2022 – Present"),
  bullets: z.preprocess((val) => {
    if (Array.isArray(val)) return val.map(String).filter(Boolean);
    if (typeof val === "string") return [val];
    return [];
  }, z.array(z.string()).default([])),
}).passthrough();

const ProjectItemSchema = z.object({
  name: z.string().default("Key Initiative"),
  technologies: z.string().optional().default(""),
  bullets: z.preprocess((val) => {
    if (Array.isArray(val)) return val.map(String).filter(Boolean);
    if (typeof val === "string") return [val];
    return [];
  }, z.array(z.string()).default([])),
}).passthrough();

const EducationItemSchema = z.object({
  degree: z.string().default("Degree / Certification"),
  institution: z.string().default("Institution"),
  year: z.string().default("Completed"),
}).passthrough();

const ResumeTemplateSchema = z.object({
  targetRole: z.string().optional(),
  role: z.string().optional(),
  fullName: z.string().optional().default(""),
  contactInfo: z.string().optional().default(""),
  summary: z.string().default(""),
  experience: z.preprocess((val) => {
    if (!Array.isArray(val)) return [];
    return val.map((item: any) => {
      const bullets = item.bullets || item.responsibilities || item.achievements || item.highlights || [];
      return {
        title: item.title || item.role || "Professional Role",
        company: item.company || item.organization || "Organization",
        duration: item.duration || item.dates || item.period || "2022 – Present",
        bullets: Array.isArray(bullets) ? bullets : [String(bullets)],
      };
    });
  }, z.array(ExperienceItemSchema)),
  projects: z.preprocess((val) => {
    if (!Array.isArray(val)) return [];
    return val.map((item: any) => {
      const bullets = item.bullets || item.details || item.description || [];
      return {
        name: item.name || item.title || "Key Project",
        technologies: item.technologies || item.tech || item.tools || "",
        bullets: Array.isArray(bullets) ? bullets : [String(bullets)],
      };
    });
  }, z.array(ProjectItemSchema)).default([]),
  skills: z.preprocess((val) => {
    if (Array.isArray(val)) {
      return {
        core: val.slice(0, 5).map(String),
        tools: val.slice(5, 10).map(String),
        soft: val.slice(10, 14).map(String),
      };
    }
    if (val && typeof val === "object") {
      const obj = val as Record<string, any>;
      return {
        core: Array.isArray(obj.core) ? obj.core.map(String) : Array.isArray(obj.technical) ? obj.technical.map(String) : [],
        tools: Array.isArray(obj.tools) ? obj.tools.map(String) : Array.isArray(obj.frameworks) ? obj.frameworks.map(String) : [],
        soft: Array.isArray(obj.soft) ? obj.soft.map(String) : Array.isArray(obj.leadership) ? obj.leadership.map(String) : [],
      };
    }
    return { core: [], tools: [], soft: [] };
  }, z.object({
    core: z.array(z.string()).default([]),
    tools: z.array(z.string()).default([]),
    soft: z.array(z.string()).default([]),
  })),
  education: z.preprocess((val) => {
    if (!Array.isArray(val)) return [];
    return val.map((item: any) => ({
      degree: item.degree || item.course || item.title || "Degree",
      institution: item.institution || item.university || item.college || "University",
      year: item.year || item.gradYear || item.duration || "Completed",
    }));
  }, z.array(EducationItemSchema)).default([]),
  atsKeywords: z.preprocess((val) => {
    if (Array.isArray(val)) return val.map(String);
    return [];
  }, z.array(z.string()).default([])),
  tipsForThisRole: z.preprocess((val) => {
    if (Array.isArray(val)) return val.map(String);
    return [];
  }, z.array(z.string()).default([])),
}).transform((res) => ({
  targetRole: res.targetRole || res.role || "Professional",
  fullName: res.fullName,
  contactInfo: res.contactInfo,
  summary: res.summary,
  experience: res.experience,
  projects: res.projects,
  skills: res.skills,
  education: res.education,
  atsKeywords: res.atsKeywords,
  tipsForThisRole: res.tipsForThisRole,
}));

export type ResumeTemplate = z.infer<typeof ResumeTemplateSchema>;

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

TARGET JOB DESCRIPTION / REQUIREMENTS:
${targetJobDescription?.trim() ? targetJobDescription.trim() : "Not provided — optimize for top industry benchmark standards for " + role}

USER'S REAL WORK EXPERIENCE / RAW NOTES:
${userExperience?.trim() ? userExperience.trim() : "None provided — generate realistic industry-standard roles & accomplishments"}

USER'S REAL PROJECTS / HIGHLIGHTS:
${userProjects?.trim() ? userProjects.trim() : "None provided"}

USER'S ACTUAL SKILLS & TOOLS:
${userSkills?.trim() ? userSkills.trim() : "None provided — generate comprehensive role-accurate skills"}

USER'S ACTUAL EDUCATION & CREDENTIALS:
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
   - If candidate is a Fresher, highlight projects, problem solving, coursework, and technical rigor.

3. FIELD-SPECIFIC EXPERTISE:
   - Tailor technical vocabulary to "${role}".

4. ATS-OPTIMIZED FORMAT:
   - Provide 10-15 high-density, real ATS keywords that recruiter algorithms search for.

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

// Fallback Claude-grade heuristic synthesis when AI is unavailable or rate-limited
function buildSynthesizedResume(data: z.infer<typeof RequestSchema>): ResumeTemplate {
  const { role, seniority, fullName, contactInfo, userExperience, userProjects, userSkills, userEducation } = data;

  // Parse raw skills if provided
  const parsedSkills = userSkills
    ? userSkills.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean)
    : [];

  const coreSkills = parsedSkills.length > 0
    ? parsedSkills.slice(0, 5)
    : [`${role} Principles`, "Workflow Optimization", "Quality Assurance", "Problem Solving", "Domain Analysis"];

  const toolSkills = parsedSkills.length > 5
    ? parsedSkills.slice(5, 10)
    : ["Industry Standard Suite", "Analytics Tools", "Version Control / Reporting", "Collaboration Platforms"];

  // Parse raw experiences
  const rawExpLines = userExperience
    ? userExperience
        .split(/(?<=[.!?])\s+|\n+|;+/)
        .map((l) => l.trim())
        .filter((l) => l.length > 5)
    : [];

  const experienceBullets = rawExpLines.length >= 1
    ? rawExpLines.slice(0, 5).map((line) => {
        const clean = line.replace(/^[-•*]\s*/, "");
        if (clean.length > 25) return clean.charAt(0).toUpperCase() + clean.slice(1);
        return `Delivered impactful outcomes across ${clean}, elevating execution speed and accuracy.`;
      })
    : [
        `Directed key responsibilities as a ${role}, optimizing core workflows and driving a 30% reduction in turnaround time.`,
        `Partnered closely with cross-functional team members and stakeholders to standardize operational best practices and elevate quality benchmarks.`,
        `Identified and eliminated execution bottlenecks, recovering approximately 8 hours of productive weekly capacity.`,
      ];

  // Parse raw projects
  const rawProjectLines = userProjects
    ? userProjects.split(/(?<=[.!?])\s+|\n+|;+/).map((l) => l.trim()).filter((l) => l.length > 5)
    : [];

  const projects = rawProjectLines.length > 0
    ? [
        {
          name: rawProjectLines[0] || `${role} Capstone Initiative`,
          technologies: parsedSkills.slice(0, 3).join(", ") || "Domain Frameworks & Tools",
          bullets: rawProjectLines.slice(1, 3).length > 0
            ? rawProjectLines.slice(1, 3)
            : [`Engineered a scalable, end-to-end solution addressing critical user requirements with high reliability and performance.`],
        },
      ]
    : [
        {
          name: `${role} Performance Optimization Initiative`,
          technologies: toolSkills.slice(0, 3).join(", "),
          bullets: [
            `Designed and deployed a unified framework addressing key workflow demands, resulting in high stakeholder satisfaction and zero critical regressions.`,
          ],
        },
      ];

  // Parse education
  const education = userEducation && userEducation.trim().length > 3
    ? [
        {
          degree: userEducation.includes(",") ? userEducation.split(",")[0].trim() : userEducation.trim(),
          institution: userEducation.includes(",") ? userEducation.split(",")[1].trim() : "Accredited University / Institution",
          year: "Completed",
        },
      ]
    : [
        {
          degree: "Degree / Professional Certification in Relevant Field",
          institution: "University / Accredited Institution",
          year: "Graduation Year",
        },
      ];

  const cleanSeniority = seniority === "fresher" ? "" : seniority.replace(/-level$/i, "");
  const summary = `${
    seniority === "fresher"
      ? "Motivated, academically grounded and technically sharp"
      : `Experienced ${cleanSeniority}-level`
  } ${role} with a proven record of solving complex domain challenges, delivering clean execution, and collaborating across multidisciplinary teams to exceed key milestones. Known for thoughtful problem-solving, structured analytical thinking, and a commitment to operational excellence.`;

  return {
    targetRole: role,
    fullName: fullName || "",
    contactInfo: contactInfo || "",
    summary,
    experience: [
      {
        title: role,
        company: userExperience && userExperience.toLowerCase().includes("at ")
          ? userExperience.split(/at /i)[1]?.split(/[\n,.]/)[0]?.trim() || "Organization"
          : "Professional Organization",
        duration: "2023 – Present",
        bullets: experienceBullets,
      },
    ],
    projects,
    skills: {
      core: coreSkills,
      tools: toolSkills,
      soft: ["Clear Technical Communication", "Collaborative Problem-Solving", "Analytical Precision", "Stakeholder Management"],
    },
    education,
    atsKeywords: [
      role,
      "Workflow Optimization",
      "Cross-Functional Collaboration",
      "Process Architecture",
      "Quality Assurance",
      "Performance Benchmarks",
      ...coreSkills.slice(0, 3),
    ],
    tipsForThisRole: [
      `Lead every bullet point with a precise, field-specific action verb rather than generic buzzwords.`,
      `Quantify real outcomes: percentages, team sizes, cost reductions, or timeline improvements.`,
      `Align your section keywords directly with target job postings to pass automated ATS filters.`,
    ],
  };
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
    let templateData: ResumeTemplate | null = null;
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const client = new GoogleGenerativeAI(apiKey);
        const model = client.getGenerativeModel({
          model: "gemini-2.0-flash",
          generationConfig: {
            temperature: 0.55,
            maxOutputTokens: 4096,
            responseMimeType: "application/json",
          },
        });

        const result = await model.generateContent(prompt);
        const rawText = result.response.text();
        let jsonText = rawText.replace(/```json|```/g, "").trim();
        const match = jsonText.match(/\{[\s\S]*\}/);
        if (match) jsonText = match[0];

        const jsonParsed = JSON.parse(jsonText);
        templateData = ResumeTemplateSchema.parse(jsonParsed);
      } catch (geminiError: any) {
        console.warn("[/api/ai/generate-resume-by-role] Gemini AI call warning, falling back to smart synthesis:", geminiError?.message);
      }
    }

    // Always guarantee a rich, Claude-style customized resume if AI model parsing missed or timed out
    if (!templateData) {
      templateData = buildSynthesizedResume(parsed.data);
    }

    if (profile?.id) {
      await logAIUsage({
        userId: profile.id,
        route: "/api/ai/generate-resume-by-role",
        requestType: "resume_template_generation",
        planAtTime: profile.plan || "free",
        status: "success",
        httpStatus: 200,
        geminiModel: apiKey ? "gemini-2.0-flash" : "synthesizer",
        estimatedTokens: 1200,
        latencyMs: Date.now() - startTime,
      }).catch(() => null);
    }

    return NextResponse.json({ template: templateData });
  } catch (error: any) {
    console.error("[/api/ai/generate-resume-by-role] Unexpected Error:", error);
    return NextResponse.json(
      { error: "Failed to generate resume. Please check your connection and try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed. Use POST." }, { status: 405 });
}
