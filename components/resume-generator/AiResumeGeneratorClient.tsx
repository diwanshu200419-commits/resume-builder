"use client";
// components/resume-generator/AiResumeGeneratorClient.tsx
//
// Interactive client component for AI Resume Generator.
// User types any role → calls /api/ai/generate-resume-by-role → renders full resume template.

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Sparkles, Loader2, Download, ChevronRight, Copy, Check, ArrowRight } from "lucide-react";
import type { ResumeTemplate } from "@/app/api/ai/generate-resume-by-role/route";

interface Props {
  popularRoles: string[];
}

const SENIORITY_OPTIONS = [
  { value: "fresher", label: "Fresher / No Experience" },
  { value: "junior", label: "Junior (0–2 years)" },
  { value: "mid-level", label: "Mid-Level (2–5 years)" },
  { value: "senior", label: "Senior (5–10 years)" },
  { value: "leadership", label: "Lead / Manager (10+ years)" },
];

export function AiResumeGeneratorClient({ popularRoles }: Props) {
  const searchParams = useSearchParams();
  const [role, setRole] = useState(searchParams?.get("role") || "");
  const [seniority, setSeniority] = useState("mid-level");
  const [template, setTemplate] = useState<ResumeTemplate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  // Auto-trigger if role is passed via URL param
  useEffect(() => {
    const urlRole = searchParams?.get("role");
    if (urlRole && urlRole.trim().length > 1) {
      setRole(urlRole);
      handleGenerate(urlRole, "mid-level");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleGenerate(roleOverride?: string, seniorityOverride?: string) {
    const targetRole = (roleOverride ?? role).trim();
    const targetSeniority = seniorityOverride ?? seniority;
    if (!targetRole) { setError("Please enter a job role or field."); return; }
    setError("");
    setLoading(true);
    setTemplate(null);

    try {
      const res = await fetch("/api/ai/generate-resume-by-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: targetRole, seniority: targetSeniority }),
      });

      if (res.status === 401) {
        setError("Please log in to generate your resume.");
        setLoading(false);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }

      const data = await res.json();
      setTemplate(data.template);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!template) return;
    const text = formatTemplateAsText(template);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function formatTemplateAsText(t: ResumeTemplate): string {
    const lines: string[] = [];
    lines.push(`[YOUR NAME]`);
    lines.push(`[Email] | [Phone] | [City, Country] | [LinkedIn URL]`);
    lines.push("");
    lines.push(`PROFESSIONAL SUMMARY`);
    lines.push(t.summary);
    lines.push("");
    lines.push(`WORK EXPERIENCE`);
    t.experience.forEach((exp) => {
      lines.push(`${exp.title} | ${exp.company} | ${exp.duration}`);
      exp.bullets.forEach((b) => lines.push(`• ${b}`));
      lines.push("");
    });
    lines.push(`SKILLS`);
    lines.push(`Core: ${t.skills.core.join(", ")}`);
    lines.push(`Tools: ${t.skills.tools.join(", ")}`);
    lines.push(`Soft Skills: ${t.skills.soft.join(", ")}`);
    lines.push("");
    lines.push(`EDUCATION`);
    t.education.forEach((e) => lines.push(`${e.degree} | ${e.institution} | ${e.year}`));
    lines.push("");
    lines.push(`ATS KEYWORDS`);
    lines.push(t.atsKeywords.join(" • "));
    return lines.join("\n");
  }

  return (
    <section id="generator" className="max-w-4xl mx-auto px-4 sm:px-6">
      {/* Input Card */}
      <div className="bg-surface border border-border rounded-2xl p-6 md:p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-text-primary mb-6 text-center">
          Type Any Job Role → Get Your Resume in Seconds
        </h2>

        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") handleGenerate(); }}
              placeholder="e.g. Software Engineer, Doctor, Chef, Teacher, CA..."
              className="w-full px-4 py-3.5 bg-background border border-border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent text-base"
            />
          </div>
          <select
            value={seniority}
            onChange={(e) => setSeniority(e.target.value)}
            className="px-4 py-3.5 bg-background border border-border rounded-xl text-text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {SENIORITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <button
          onClick={() => handleGenerate()}
          disabled={loading || !role.trim()}
          className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-accent hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors text-base"
        >
          {loading ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Generating Your Resume…</>
          ) : (
            <><Sparkles className="w-5 h-5" /> Generate Resume for "{role || "My Role"}"</>
          )}
        </button>

        {error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm flex items-center gap-2">
            <span>⚠</span> {error}
            {error.includes("log in") && (
              <a href="/login" className="ml-auto underline font-semibold">Log in →</a>
            )}
          </div>
        )}

        {/* Quick role chips */}
        <div className="mt-5 flex flex-wrap gap-2">
          {popularRoles.slice(0, 12).map((r) => (
            <button
              key={r}
              onClick={() => { setRole(r); handleGenerate(r, seniority); }}
              className="px-3 py-1.5 text-xs font-medium bg-background border border-border rounded-full text-text-secondary hover:border-accent hover:text-accent transition-colors"
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="mt-8 bg-surface border border-border rounded-2xl p-8 animate-pulse space-y-4">
          <div className="h-6 bg-border rounded w-1/3" />
          <div className="h-4 bg-border rounded w-full" />
          <div className="h-4 bg-border rounded w-5/6" />
          <div className="h-4 bg-border rounded w-4/6" />
          <div className="h-px bg-border my-6" />
          <div className="h-5 bg-border rounded w-1/4" />
          <div className="space-y-2">
            {[1,2,3].map(i => <div key={i} className="h-4 bg-border rounded w-full" />)}
          </div>
          <p className="text-center text-text-secondary text-sm pt-4">AI is generating your {role} resume…</p>
        </div>
      )}

      {/* Result */}
      {template && !loading && (
        <div ref={resultRef} className="mt-8 space-y-6">
          {/* Header bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-accent/10 border border-accent/20 rounded-xl p-4">
            <div>
              <p className="text-accent font-bold text-lg">✅ {template.targetRole} Resume Template Generated</p>
              <p className="text-text-secondary text-sm mt-1">Replace all <code className="bg-background px-1 rounded">[Placeholder]</code> values with your real information.</p>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <button
                onClick={handleCopy}
                className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium text-text-primary hover:border-accent hover:text-accent transition-colors"
              >
                {copied ? <><Check className="w-4 h-4 text-green-400" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Text</>}
              </button>
              <a
                href="/builder"
                className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-lg text-sm font-bold hover:bg-accent/90 transition-colors"
              >
                Open in Builder <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Summary */}
          <ResumeSection title="Professional Summary">
            <p className="text-text-primary text-sm leading-relaxed italic">&ldquo;{template.summary}&rdquo;</p>
          </ResumeSection>

          {/* Experience */}
          <ResumeSection title="Work Experience">
            <div className="space-y-6">
              {template.experience.map((exp, i) => (
                <div key={i}>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-2">
                    <div>
                      <span className="font-bold text-text-primary">{exp.title}</span>
                      <span className="text-text-secondary"> · {exp.company}</span>
                    </div>
                    <span className="text-xs text-text-secondary bg-background px-2 py-0.5 rounded border border-border">{exp.duration}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {exp.bullets.map((b, j) => (
                      <li key={j} className="flex gap-2 text-sm text-text-primary">
                        <ChevronRight className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </ResumeSection>

          {/* Skills */}
          <ResumeSection title="Skills">
            <div className="space-y-3">
              {[
                { label: "Core Skills", items: template.skills.core, color: "bg-accent/10 text-accent border-accent/20" },
                { label: "Tools & Platforms", items: template.skills.tools, color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
                { label: "Soft Skills", items: template.skills.soft, color: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
              ].map((s) => (
                <div key={s.label} className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-text-secondary w-28 flex-shrink-0">{s.label}:</span>
                  {s.items.map((skill) => (
                    <span key={skill} className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${s.color}`}>{skill}</span>
                  ))}
                </div>
              ))}
            </div>
          </ResumeSection>

          {/* Education */}
          <ResumeSection title="Education">
            {template.education.map((e, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:justify-between gap-1 text-sm">
                <span className="font-semibold text-text-primary">{e.degree} · {e.institution}</span>
                <span className="text-text-secondary">{e.year}</span>
              </div>
            ))}
          </ResumeSection>

          {/* ATS Keywords */}
          <ResumeSection title="🎯 Top ATS Keywords for This Role">
            <p className="text-xs text-text-secondary mb-3">Include these exact keywords in your resume to pass ATS filters for {template.targetRole} roles.</p>
            <div className="flex flex-wrap gap-2">
              {template.atsKeywords.map((kw) => (
                <span key={kw} className="px-3 py-1 text-xs font-semibold bg-green-500/10 text-green-400 border border-green-500/20 rounded-full">{kw}</span>
              ))}
            </div>
          </ResumeSection>

          {/* Tips */}
          <ResumeSection title={`💡 ${template.targetRole} Resume Tips`}>
            <ul className="space-y-2">
              {template.tipsForThisRole.map((tip, i) => (
                <li key={i} className="flex gap-2 text-sm text-text-primary">
                  <span className="text-accent font-bold flex-shrink-0">{i + 1}.</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </ResumeSection>

          {/* CTA after result */}
          <div className="bg-surface border border-border rounded-xl p-6 flex flex-col sm:flex-row items-center gap-4 justify-between">
            <div>
              <p className="font-bold text-text-primary">Next step: check your ATS score</p>
              <p className="text-sm text-text-secondary">Paste this resume + a job description to get your exact ATS match score and missing keywords — free.</p>
            </div>
            <a
              href="/free-ats-resume-checker"
              className="flex-shrink-0 flex items-center gap-2 px-6 py-3 bg-accent text-white font-bold rounded-xl hover:bg-accent/90 transition-colors text-sm"
            >
              Check ATS Score Free <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

function ResumeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-6">
      <h3 className="text-base font-bold text-text-primary mb-4 pb-3 border-b border-border">{title}</h3>
      {children}
    </div>
  );
}
