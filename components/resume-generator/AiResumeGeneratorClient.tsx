"use client";
// components/resume-generator/AiResumeGeneratorClient.tsx
//
// VayloAI — Claude-Grade Universal AI Resume Generator for Every Field
// User fills in their real background details (or raw notes) and the AI crafts
// an articulate, human-friendly, impact-driven, 100% ATS-optimized resume.

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Sparkles,
  Loader2,
  ChevronRight,
  Copy,
  Check,
  ArrowRight,
  User,
  Briefcase,
  FileText,
  GraduationCap,
  Wrench,
  Target,
  SlidersHorizontal,
  Download,
  RotateCcw,
  FileDown,
  Printer,
} from "lucide-react";
import type { ResumeTemplate } from "@/app/api/ai/generate-resume-by-role/route";
import type { ResumeData } from "@/lib/resume/draft-sync";

interface Props {
  popularRoles: string[];
}

const SENIORITY_OPTIONS = [
  { value: "fresher", label: "Fresher / Entry Level (0 yrs)" },
  { value: "junior", label: "Junior (0–2 years)" },
  { value: "mid-level", label: "Mid-Level (2–5 years)" },
  { value: "senior", label: "Senior Specialist (5–10 years)" },
  { value: "leadership", label: "Lead / Manager / Director (10+ years)" },
];

export function AiResumeGeneratorClient({ popularRoles }: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Mode: "custom" (fill details) vs "quick" (instant template)
  const [mode, setMode] = useState<"custom" | "quick">("custom");

  // Form State
  const [role, setRole] = useState(searchParams?.get("role") || "");
  const [seniority, setSeniority] = useState("mid-level");
  const [fullName, setFullName] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [targetJobDescription, setTargetJobDescription] = useState("");
  const [userExperience, setUserExperience] = useState("");
  const [userProjects, setUserProjects] = useState("");
  const [userSkills, setUserSkills] = useState("");
  const [userEducation, setUserEducation] = useState("");
  const [customInstructions, setCustomInstructions] = useState("");

  // Output & UI State
  const [template, setTemplate] = useState<ResumeTemplate | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [transferredToBuilder, setTransferredToBuilder] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  // Auto-trigger if role is passed via URL query param
  useEffect(() => {
    const urlRole = searchParams?.get("role");
    if (urlRole && urlRole.trim().length > 1) {
      setRole(urlRole);
    }
  }, [searchParams]);

  // Animated loading step ticker
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingStep((s) => (s + 1) % 4);
    }, 1800);
    return () => clearInterval(interval);
  }, [loading]);

  const LOADING_STEPS = [
    "Analyzing your field requirements and role benchmarks...",
    "Transforming raw experiences into human-friendly impact achievements...",
    "Eliminating robotic AI clichés and elevating vocabulary...",
    "Structuring single-column layout with high-density ATS keywords...",
  ];

  async function handleGenerate(roleOverride?: string, seniorityOverride?: string) {
    if (loading) return;
    const targetRole = (roleOverride ?? role).trim();
    const targetSeniority = seniorityOverride ?? seniority;

    if (!targetRole) {
      setError("Please enter your target job role or career field.");
      return;
    }

    setError("");
    setLoading(true);
    setTemplate(null);
    setTransferredToBuilder(false);

    try {
      const payload = {
        role: targetRole,
        seniority: targetSeniority,
        fullName: fullName.trim() || undefined,
        contactInfo: contactInfo.trim() || undefined,
        targetJobDescription: targetJobDescription.trim() || undefined,
        userExperience: userExperience.trim() || undefined,
        userProjects: userProjects.trim() || undefined,
        userSkills: userSkills.trim() || undefined,
        userEducation: userEducation.trim() || undefined,
        customInstructions: customInstructions.trim() || undefined,
      };

      const res = await fetch("/api/ai/generate-resume-by-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Something went wrong while generating. Please try again.");
        setLoading(false);
        return;
      }

      const data = await res.json();
      setTemplate(data.template);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
    } catch {
      setError("Network error. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  // Format template into clean ATS-safe plain text
  function formatTemplateAsText(t: ResumeTemplate): string {
    const lines: string[] = [];
    lines.push(t.fullName?.trim() ? t.fullName.toUpperCase() : "[YOUR NAME]");
    lines.push(t.contactInfo?.trim() ? t.contactInfo : "[Email] | [Phone] | [City, Country] | [LinkedIn URL]");
    lines.push("");
    lines.push("PROFESSIONAL SUMMARY");
    lines.push(t.summary);
    lines.push("");
    lines.push("WORK EXPERIENCE");
    t.experience.forEach((exp) => {
      lines.push(`${exp.title} | ${exp.company} (${exp.duration})`);
      exp.bullets.forEach((b) => lines.push(`• ${b}`));
      lines.push("");
    });

    if (t.projects && t.projects.length > 0) {
      lines.push("KEY PROJECTS & INITIATIVES");
      t.projects.forEach((p) => {
        lines.push(`${p.name}${p.technologies ? ` — Technologies: ${p.technologies}` : ""}`);
        p.bullets.forEach((b) => lines.push(`• ${b}`));
        lines.push("");
      });
    }

    lines.push("CORE SKILLS & TECHNOLOGIES");
    lines.push(`Domain Expertise: ${t.skills.core.join(", ")}`);
    lines.push(`Tools & Frameworks: ${t.skills.tools.join(", ")}`);
    lines.push(`Professional Competencies: ${t.skills.soft.join(", ")}`);
    lines.push("");

    lines.push("EDUCATION & CREDENTIALS");
    t.education.forEach((e) => lines.push(`${e.degree} | ${e.institution} | ${e.year}`));
    lines.push("");

    lines.push("ATS KEYWORDS & COMPETENCY TAGS");
    lines.push(t.atsKeywords.join(" • "));

    return lines.join("\n");
  }

  function handleCopy() {
    if (!template) return;
    const text = formatTemplateAsText(template);
    if (typeof navigator !== "undefined" && navigator?.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text: string) {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignored
    }
  }

  function handleDownloadText() {
    if (!template) return;
    const text = formatTemplateAsText(template);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(template.targetRole || "resume").toLowerCase().replace(/[^a-z0-9]/g, "_")}_resume_ats.txt`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }

  // 1-Click Server-Generated Vector PDF Download
  async function handleDownloadPDF() {
    if (!template) return;
    setDownloadingPdf(true);
    try {
      const content = formatTemplateAsText(template);
      const candidateName = template.fullName?.trim() || fullName.trim() || "Candidate";
      const jobTitle = template.targetRole || role || "Professional";

      const res = await fetch("/api/download/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          candidateName,
          jobTitle,
        }),
      });

      if (!res.ok) {
        throw new Error("PDF generation service returned non-200 status");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const firstName = candidateName.split(" ")[0] || "VayloAI";
      a.download = `${firstName}-${jobTitle.replace(/\s+/g, "-")}-Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.warn("Direct PDF download failed, falling back to print view:", err);
      window.print();
    } finally {
      setDownloadingPdf(false);
    }
  }

  // Browser Print / Save as PDF
  function handlePrint() {
    window.print();
  }

  // Transfer generated resume directly into the interactive /builder
  function handleTransferToBuilder() {
    if (!template) return;

    try {
      const builderExperiences = template.experience.map((exp, i) => ({
        id: `exp-${Date.now()}-${i}`,
        company: exp.company,
        role: exp.title,
        duration: exp.duration,
        bullets: exp.bullets.map((b) => `- ${b}`).join("\n"),
      }));

      // Map projects into experiences so they are preserved and editable in the builder
      if (template.projects && template.projects.length > 0) {
        template.projects.forEach((proj, idx) => {
          builderExperiences.push({
            id: `proj-${Date.now()}-${idx}`,
            company: proj.technologies ? `Project (${proj.technologies})` : "Key Project",
            role: proj.name,
            duration: "Key Initiative",
            bullets: proj.bullets.map((b) => `- ${b}`).join("\n"),
          });
        });
      }

      const builderEducations = template.education.map((edu, i) => ({
        id: `edu-${Date.now()}-${i}`,
        school: edu.institution,
        degree: edu.degree,
        duration: edu.year,
      }));

      const combinedSkills = [
        ...template.skills.core,
        ...template.skills.tools,
        ...template.skills.soft,
      ].join(", ");

      // Extract real contact details from user input
      let parsedEmail = "candidate@example.com";
      let parsedPhone = "+91 98765 43210";
      let parsedLocation = "India";

      const rawContact = template.contactInfo || contactInfo || "";
      if (rawContact) {
        const parts = rawContact.split(/[|•,]+/).map((s) => s.trim()).filter(Boolean);
        for (const part of parts) {
          if (part.includes("@")) {
            parsedEmail = part;
          } else if (/[\d+]{7,}/.test(part.replace(/\s+/g, ""))) {
            parsedPhone = part;
          } else if (part.length > 2 && !parsedLocation || parsedLocation === "India") {
            parsedLocation = part;
          }
        }
      }

      const resumeDraft: ResumeData = {
        template: "Minimalist",
        personal: {
          name: template.fullName?.trim() || fullName.trim() || "Candidate Name",
          title: template.targetRole,
          email: parsedEmail,
          phone: parsedPhone,
          location: parsedLocation,
          summary: template.summary,
        },
        experiences: builderExperiences,
        educations: builderEducations,
        skills: combinedSkills,
      };

      localStorage.setItem("vaylo_resume_draft", JSON.stringify(resumeDraft));
      localStorage.setItem("vaylo_fresh_generator_draft", "true");
      setTransferredToBuilder(true);
      router.push("/builder");
    } catch (e) {
      console.error("Transfer error:", e);
      router.push("/builder");
    }
  }

  return (
    <section id="generator" className="max-w-4xl mx-auto px-4 sm:px-6">
      {/* Mode Switcher Tabs */}
      <div className="flex items-center justify-center gap-2 mb-6">
        <button
          onClick={() => setMode("custom")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
            mode === "custom"
              ? "bg-accent text-white shadow-md shadow-accent/20"
              : "bg-surface border border-border text-text-secondary hover:text-text-primary"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Build with My Details (Claude AI Mode)
        </button>
        <button
          onClick={() => setMode("quick")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
            mode === "quick"
              ? "bg-accent text-white shadow-md shadow-accent/20"
              : "bg-surface border border-border text-text-secondary hover:text-text-primary"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Quick Role Blueprint
        </button>
      </div>

      {/* Main Generator Card */}
      <div className="bg-surface border border-border rounded-2xl p-6 md:p-8 shadow-xl">
        <div className="text-center mb-6">
          <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary">
            {mode === "custom"
              ? "Build Your Human-Friendly, ATS-Optimized Resume"
              : "Instant Role-Specific Resume Blueprint"}
          </h2>
          <p className="text-sm text-text-secondary mt-1 max-w-xl mx-auto">
            {mode === "custom"
              ? "Fill in your details or rough notes below. Claude-grade AI will articulate your experience, eliminate robotic buzzwords, and align it for top ATS filters."
              : "Select or type any job field to generate an instant industry-standard ATS resume template."}
          </p>
        </div>

        {/* Form Fields */}
        <div className="space-y-5">
          {/* Row 1: Target Role & Seniority */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-accent" /> Target Job Role / Field *
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Full Stack Engineer, High School Teacher, Staff Nurse, Corporate Lawyer..."
                className="w-full px-4 py-3 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-accent" /> Career Level
              </label>
              <select
                value={seniority}
                onChange={(e) => setSeniority(e.target.value)}
                className="w-full px-3 py-3 bg-background border border-border rounded-xl text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {SENIORITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Expanded Custom Details Mode */}
          {mode === "custom" && (
            <>
              {/* Row 2: Name & Contact Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-accent" /> Your Full Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Diwanshu Sharma"
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-accent" /> Contact / Location (Optional)
                  </label>
                  <input
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="e.g. diwanshu@vayloai.online | +91 98765 43210 | Bengaluru, India"
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                  />
                </div>
              </div>

              {/* Row 3: Your Actual Experience / Rough Notes */}
              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-accent" /> Your Real Work Experience & Responsibilities (Or Rough Notes)
                  </span>
                  <span className="text-[11px] font-normal text-accent">AI turns rough notes into articulate bullets</span>
                </label>
                <textarea
                  rows={3}
                  value={userExperience}
                  onChange={(e) => setUserExperience(e.target.value)}
                  placeholder="Paste your past jobs or rough notes: e.g. Worked at ABC Corp as Junior Dev for 2 years. Built REST APIs in Node.js, handled MongoDB optimization, reduced page loading time, fixed client support tickets."
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm resize-none"
                />
              </div>

              {/* Row 4: Key Projects & Highlights */}
              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-accent" /> Key Projects, Academic Work, or Highlights (Optional)
                </label>
                <textarea
                  rows={2}
                  value={userProjects}
                  onChange={(e) => setUserProjects(e.target.value)}
                  placeholder="e.g. E-Commerce Microservices Project: Built cart and checkout service in FastAPI, deployed on AWS with Docker, handled 5,000 simulated users."
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm resize-none"
                />
              </div>

              {/* Row 5: Skills & Education */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-accent" /> Your Skills & Tools (Optional)
                  </label>
                  <input
                    type="text"
                    value={userSkills}
                    onChange={(e) => setUserSkills(e.target.value)}
                    placeholder="e.g. Python, React, SQL, AWS, Docker, Clinical Triage, Financial Modeling"
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-accent" /> Education & Degree (Optional)
                  </label>
                  <input
                    type="text"
                    value={userEducation}
                    onChange={(e) => setUserEducation(e.target.value)}
                    placeholder="e.g. B.Tech Computer Science, Delhi University, 2024"
                    className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm"
                  />
                </div>
              </div>

              {/* Row 6: Target Job Description (JD) */}
              <div>
                <label className="block text-xs font-bold text-text-secondary uppercase mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-accent" /> Target Job Description (JD) to Match (Optional)
                  </span>
                  <span className="text-[11px] font-normal text-text-muted">Extracts & injects exact keywords</span>
                </label>
                <textarea
                  rows={2}
                  value={targetJobDescription}
                  onChange={(e) => setTargetJobDescription(e.target.value)}
                  placeholder="Paste the job requirements from LinkedIn/Naukri. The AI will align your resume bullets and skills directly to this JD."
                  className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm resize-none"
                />
              </div>
            </>
          )}

          {/* Action Button */}
          <button
            onClick={() => handleGenerate()}
            disabled={loading || !role.trim()}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-accent hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-accent/25 text-base"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Crafting Claude-Grade Resume for {role || "Your Field"}…
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                {mode === "custom"
                  ? `Generate Human-Friendly Resume for "${role || "My Field"}"`
                  : `Generate Blueprint Template for "${role || "My Field"}"`}
              </span>
            )}
          </button>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm flex items-center gap-2">
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          {/* Quick role chips for fast selection */}
          <div className="pt-2">
            <p className="text-xs font-medium text-text-muted mb-2">Or choose a popular field to start:</p>
            <div className="flex flex-wrap gap-2">
              {popularRoles.slice(0, 14).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setRole(r);
                    if (mode === "quick") handleGenerate(r, seniority);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors ${
                    role === r
                      ? "bg-accent/20 border border-accent text-accent"
                      : "bg-background border border-border text-text-secondary hover:border-accent hover:text-accent"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Loading state indicator with progressive step explanation */}
      {loading && (
        <div className="mt-8 bg-surface border border-border rounded-2xl p-8 text-center space-y-4 shadow-lg animate-pulse">
          <div className="w-12 h-12 bg-accent/20 rounded-2xl flex items-center justify-center mx-auto text-accent">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
          <h3 className="text-lg font-bold text-text-primary">
            AI Career Architect at Work
          </h3>
          <p className="text-sm text-accent font-medium max-w-md mx-auto">
            {LOADING_STEPS[loadingStep]}
          </p>
          <div className="w-full bg-background rounded-full h-1.5 max-w-xs mx-auto overflow-hidden">
            <div className="bg-accent h-1.5 rounded-full animate-indeterminate" />
          </div>
        </div>
      )}

      {/* Rendered Resume Output */}
      {template && !loading && (
        <div ref={resultRef} className="mt-10 space-y-6">
          {/* Top Success Bar & Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-accent/10 border border-accent/30 rounded-2xl p-5 shadow-sm print:hidden">
            <div>
              <p className="text-accent font-bold text-lg flex items-center gap-2">
                <Check className="w-5 h-5 text-green-400" />
                {template.targetRole} Resume — Ready to Apply
              </p>
              <p className="text-text-secondary text-xs mt-1">
                Written with authentic, Claude-grade articulate phrasing and 100% ATS-optimized single-column formatting.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 flex-shrink-0">
              <button
                onClick={handleDownloadPDF}
                disabled={downloadingPdf}
                className="flex items-center gap-1.5 px-4 py-2 bg-accent text-white rounded-xl text-xs font-bold hover:bg-accent/90 transition-all shadow-md shadow-accent/20 disabled:opacity-50"
                title="Download ATS-ready vector PDF directly"
              >
                {downloadingPdf ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating PDF...
                  </>
                ) : (
                  <>
                    <FileDown className="w-3.5 h-3.5" /> Download PDF
                  </>
                )}
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3.5 py-2 border border-border rounded-xl text-xs font-semibold text-text-primary bg-surface hover:border-accent hover:text-accent transition-colors"
                title="Print or Save as PDF via browser"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </button>
              <button
                onClick={handleTransferToBuilder}
                className="flex items-center gap-1.5 px-3.5 py-2 border border-accent/40 rounded-xl text-xs font-semibold text-accent bg-accent/10 hover:bg-accent/20 transition-colors"
                title="Edit each section in full interactive builder"
              >
                Open in Full Builder <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3.5 py-2 border border-border rounded-xl text-xs font-semibold text-text-primary bg-surface hover:border-accent hover:text-accent transition-colors"
                title="Copy entire formatted resume to clipboard"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-400" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Text
                  </>
                )}
              </button>
              <button
                onClick={handleDownloadText}
                className="flex items-center gap-1.5 px-3.5 py-2 border border-border rounded-xl text-xs font-semibold text-text-primary bg-surface hover:border-accent hover:text-accent transition-colors"
                title="Download ATS plain text file"
              >
                <Download className="w-3.5 h-3.5" /> Plain Text (.txt)
              </button>
            </div>
          </div>

          {/* Formatted Claude-Grade ATS Paper Document */}
          <div
            id="resume-paper-document"
            className="bg-white text-gray-900 border border-gray-200/90 rounded-2xl shadow-2xl p-7 sm:p-12 max-w-[850px] mx-auto font-sans space-y-6 print:shadow-none print:border-none print:p-0 print:m-0 print:max-w-none print:text-black"
          >
            {/* Candidate Header */}
            <div className="text-center pb-4 border-b-2 border-gray-900">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 tracking-tight uppercase">
                {template.fullName?.trim() || fullName.trim() || "CANDIDATE NAME"}
              </h1>
              <p className="text-sm font-bold text-gray-700 tracking-wider uppercase mt-1">
                {template.targetRole}
              </p>
              <p className="text-xs text-gray-600 mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                {template.contactInfo?.trim() ||
                  contactInfo.trim() ||
                  "email@example.com • +91 98765 43210 • City, India • linkedin.com/in/profile"}
              </p>
            </div>

            {/* Section: Professional Summary */}
            <div className="space-y-1.5">
              <h2 className="text-xs font-bold text-gray-950 uppercase tracking-widest border-b border-gray-300 pb-1">
                Professional Summary
              </h2>
              <p className="text-xs sm:text-sm text-gray-800 leading-relaxed text-justify">
                {template.summary}
              </p>
            </div>

            {/* Section: Core Competencies & Technical Skills */}
            <div className="space-y-1.5">
              <h2 className="text-xs font-bold text-gray-950 uppercase tracking-widest border-b border-gray-300 pb-1">
                Core Competencies & Technical Skills
              </h2>
              <div className="space-y-1 text-xs sm:text-sm text-gray-800">
                <p>
                  <strong className="text-gray-950 font-semibold">Core Domain Skills:</strong>{" "}
                  {template.skills.core.join(" • ")}
                </p>
                <p>
                  <strong className="text-gray-950 font-semibold">Tools, Frameworks & Platforms:</strong>{" "}
                  {template.skills.tools.join(" • ")}
                </p>
                <p>
                  <strong className="text-gray-950 font-semibold">Professional Competencies:</strong>{" "}
                  {template.skills.soft.join(" • ")}
                </p>
              </div>
            </div>

            {/* Section: Professional Experience */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-gray-950 uppercase tracking-widest border-b border-gray-300 pb-1">
                Professional Experience
              </h2>
              <div className="space-y-4">
                {template.experience.map((exp, i) => (
                  <div key={i} className="space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm">
                      <div>
                        <span className="font-bold text-gray-950">{exp.title}</span>
                        <span className="text-gray-700 font-semibold"> — {exp.company}</span>
                      </div>
                      <span className="text-xs font-semibold text-gray-600 sm:text-right">
                        {exp.duration}
                      </span>
                    </div>
                    <ul className="space-y-1 pt-0.5">
                      {exp.bullets.map((b, j) => (
                        <li key={j} className="flex gap-2 text-xs sm:text-sm text-gray-800 leading-relaxed">
                          <span className="text-gray-950 font-bold select-none">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Section: Key Projects (if present) */}
            {template.projects && template.projects.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-xs font-bold text-gray-950 uppercase tracking-widest border-b border-gray-300 pb-1">
                  Key Projects & Technical Initiatives
                </h2>
                <div className="space-y-3">
                  {template.projects.map((proj, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm">
                        <span className="font-bold text-gray-950">{proj.name}</span>
                        {proj.technologies && (
                          <span className="text-xs font-medium text-gray-600 italic">
                            Technologies: {proj.technologies}
                          </span>
                        )}
                      </div>
                      <ul className="space-y-1">
                        {proj.bullets.map((b, j) => (
                          <li key={j} className="flex gap-2 text-xs sm:text-sm text-gray-800 leading-relaxed">
                            <span className="text-gray-950 font-bold select-none">•</span>
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section: Education & Credentials */}
            <div className="space-y-2">
              <h2 className="text-xs font-bold text-gray-950 uppercase tracking-widest border-b border-gray-300 pb-1">
                Education & Credentials
              </h2>
              <div className="space-y-1.5">
                {template.education.map((edu, i) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm">
                    <span className="font-semibold text-gray-950">
                      {edu.degree} — <span className="text-gray-700 font-normal">{edu.institution}</span>
                    </span>
                    <span className="text-xs font-semibold text-gray-600">{edu.year}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recruiter Strategy Tips & ATS Keywords */}
          <div className="bg-surface border border-border rounded-2xl p-6 md:p-8 space-y-4 print:hidden">
            <div>
              <p className="text-xs font-bold text-text-primary uppercase tracking-wider mb-2">
                Targeted ATS Keywords Embedded:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {template.atsKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 text-xs bg-background border border-border text-text-primary rounded-lg font-medium"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-text-primary uppercase tracking-wider mb-2">
                Hiring Manager Recommendations for {template.targetRole}:
              </p>
              <ul className="space-y-1 text-xs text-text-secondary">
                {template.tipsForThisRole.map((tip, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-accent font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Builder & Download CTA */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border print:hidden">
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-text-muted hover:text-text-primary transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Edit details & regenerate
            </button>
            <div className="flex flex-wrap gap-3 w-full sm:w-auto">
              <button
                onClick={handleDownloadPDF}
                disabled={downloadingPdf}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3 bg-surface border border-border font-bold rounded-xl text-text-primary hover:border-accent hover:text-accent transition-all text-xs"
              >
                {downloadingPdf ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                  </>
                ) : (
                  <>
                    <FileDown className="w-4 h-4" /> Download PDF
                  </>
                )}
              </button>
              <button
                onClick={handleTransferToBuilder}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-accent text-white font-bold rounded-xl hover:bg-accent/90 transition-all shadow-lg shadow-accent/20 text-xs sm:text-sm"
              >
                Open in Full Interactive Builder <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Print Styling for Clean 1-Click PDF Generation */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @media print {
              body {
                background: #ffffff !important;
                color: #000000 !important;
              }
              nav, footer, header, #generator form, .print\\:hidden {
                display: none !important;
              }
              #resume-paper-document {
                border: none !important;
                box-shadow: none !important;
                padding: 0 !important;
                margin: 0 !important;
                max-width: 100% !important;
                width: 100% !important;
              }
            }
          `,
        }}
      />
    </section>
  );
}
