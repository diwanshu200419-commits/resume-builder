// lib/resume/draft-sync.ts
//
// VayloAI — Persistent Resume Draft & Cloud Autosave Engine
// Handles Supabase debounced autosave, local cache fallback, and multi-device continuity.

export interface ResumePersonal {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
}

export interface ResumeExperience {
  id: string;
  company: string;
  role: string;
  duration: string;
  bullets: string;
}

export interface ResumeEducation {
  id: string;
  school: string;
  degree: string;
  duration: string;
}

export interface ResumeData {
  template: string; // "Minimalist" | "Developer" | "Executive" | "Creative"
  personal: ResumePersonal;
  experiences: ResumeExperience[];
  educations: ResumeEducation[];
  skills: string;
}

export const DEFAULT_RESUME_DATA: ResumeData = {
  template: "Minimalist",
  personal: {
    name: "John Doe",
    title: "Software Engineer",
    email: "john.doe@example.com",
    phone: "+1 234 567 890",
    location: "San Francisco, CA",
    summary: "Versatile and results-driven Software Engineer with proven experience building high-scale web platforms, distributed APIs, and AI-powered product features.",
  },
  experiences: [
    {
      id: "exp-1",
      company: "VayloAI",
      role: "Full Stack Engineer",
      duration: "2024 - Present",
      bullets: "- Built dynamic checkout and AI career tools resulting in a 40% engagement boost.\n- Optimized backend queries reducing response latency by 200ms.\n- Integrated automated ATS scanning algorithms with explainable scoring.",
    },
    {
      id: "exp-2",
      company: "TechNova Solutions",
      role: "Frontend Developer",
      duration: "2022 - 2024",
      bullets: "- Developed high-performance React component libraries and design systems.\n- Reduced bundle size by 35% using Next.js code-splitting and dynamic imports.",
    },
  ],
  educations: [
    {
      id: "edu-1",
      school: "University of Technology",
      degree: "B.S. in Computer Science",
      duration: "2018 - 2022",
    },
  ],
  skills: "React, Next.js, TypeScript, Node.js, PostgreSQL, Tailwind CSS, Python, Docker, Git",
};

const LOCAL_STORAGE_KEY = "vaylo_resume_draft";
const FRESH_GENERATOR_DRAFT_KEY = "vaylo_fresh_generator_draft";

/**
 * Converts structured ResumeData into clean ATS-formatted plain text.
 */
export function formatResumeToText(resume: ResumeData): string {
  const parts: string[] = [];

  // Header
  parts.push(resume.personal.name.toUpperCase());
  parts.push(resume.personal.title);
  const contacts = [
    resume.personal.email,
    resume.personal.phone,
    resume.personal.location,
  ].filter(Boolean);
  if (contacts.length > 0) {
    parts.push(contacts.join(" | "));
  }
  parts.push("");

  // Summary
  if (resume.personal.summary) {
    parts.push("PROFESSIONAL SUMMARY");
    parts.push(resume.personal.summary.trim());
    parts.push("");
  }

  // Experience
  if (resume.experiences && resume.experiences.length > 0) {
    parts.push("WORK EXPERIENCE");
    for (const exp of resume.experiences) {
      parts.push(`${exp.role} | ${exp.company} (${exp.duration})`);
      if (exp.bullets) {
        const bulletLines = exp.bullets
          .split("\n")
          .map((b) => b.trim())
          .filter(Boolean);
        for (const line of bulletLines) {
          parts.push(line.startsWith("-") || line.startsWith("•") ? line : `- ${line}`);
        }
      }
      parts.push("");
    }
  }

  // Education
  if (resume.educations && resume.educations.length > 0) {
    parts.push("EDUCATION");
    for (const edu of resume.educations) {
      parts.push(`${edu.degree} - ${edu.school} (${edu.duration})`);
    }
    parts.push("");
  }

  // Skills
  if (resume.skills) {
    parts.push("TECHNICAL SKILLS");
    parts.push(resume.skills.trim());
    parts.push("");
  }

  return parts.join("\n");
}

/**
 * Loads the active resume draft from Supabase with localStorage fallback
 */
export async function loadResumeDraft(
  supabase: any,
  userId: string | null
): Promise<ResumeData | null> {
  // Check if a fresh draft was just transferred from the AI Resume Generator
  if (typeof window !== "undefined") {
    try {
      const isFresh = localStorage.getItem(FRESH_GENERATOR_DRAFT_KEY) === "true";
      if (isFresh) {
        localStorage.removeItem(FRESH_GENERATOR_DRAFT_KEY);
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const freshDraft = JSON.parse(raw) as ResumeData;
          // If authenticated, persist this fresh draft immediately to cloud
          if (userId && supabase) {
            saveResumeDraftToCloud(supabase, userId, freshDraft).catch(() => null);
          }
          return freshDraft;
        }
      }
    } catch (e) {
      console.warn("Fresh draft load error:", e);
    }
  }

  // If user is not authenticated, fallback to local storage
  if (!userId) {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  try {
    const { data, error } = await supabase
      .from("resume_drafts")
      .select("draft_data, updated_at")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data?.draft_data) {
      // Fallback to local storage if present
      const raw = typeof window !== "undefined" ? localStorage.getItem(LOCAL_STORAGE_KEY) : null;
      return raw ? JSON.parse(raw) : null;
    }

    return data.draft_data as ResumeData;
  } catch (err) {
    console.warn("[Resume Sync] Error loading draft from Supabase:", err);
    const raw = typeof window !== "undefined" ? localStorage.getItem(LOCAL_STORAGE_KEY) : null;
    return raw ? JSON.parse(raw) : null;
  }
}

/**
 * Saves or autosaves resume draft to Supabase with write-through local resilience
 */
export async function saveResumeDraftToCloud(
  supabase: any,
  userId: string | null,
  draftData: ResumeData
): Promise<{ success: boolean; source: "supabase" | "local_fallback" }> {
  // Write-through local cache for resilience during editing
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(draftData));
    } catch (e) {
      console.warn("Local resume draft write error:", e);
    }
  }

  if (!userId) {
    return { success: true, source: "local_fallback" };
  }

  try {
    const { error } = await supabase
      .from("resume_drafts")
      .upsert(
        {
          user_id: userId,
          draft_data: draftData,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

    if (error) {
      console.warn("[Resume Sync] Failed to autosave to Supabase:", error.message);
      return { success: false, source: "local_fallback" };
    }

    return { success: true, source: "supabase" };
  } catch (err) {
    console.error("[Resume Sync] Unexpected error autosaving draft:", err);
    return { success: false, source: "local_fallback" };
  }
}
