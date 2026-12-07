"use client";

import { useState, useCallback, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Lock,
  Sparkles,
  ChevronRight,
  ClipboardPaste,
  Target,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { validateResumeFile } from "@/lib/validate-resume";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ShareATSModal } from "@/components/ats/ShareATSModal";
import { trackEvent } from "@/lib/analytics";
import { CareerSponsorBanner } from "@/components/monetization/CareerSponsorBanner";

const INDUSTRY_PROFILE_LABELS: Record<string, string> = {
  tech: "Tech & Software",
  finance: "Finance & Accounting",
  marketing: "Marketing & Growth",
  healthcare: "Healthcare & Medical",
  executive: "Executive Leadership",
  sales: "Sales & Business Dev",
  hr: "HR & Talent",
  operations: "Operations & Supply Chain",
  education: "Education & Teaching",
  legal: "Legal & Compliance",
  engineering: "Core Engineering",
  general: "Universal Standard",
};

type PriorityFix = {
  rank: number;
  title: string;
  recommendation: string;
  estimatedImpact: "HIGH" | "MEDIUM" | "LOW";
  category: string;
};

type PublicATSResult = {
  atsScore: number;
  keywordMatchScore: number;
  skillsMatchScore: number;
  readabilityScore: number;
  formatScore: number;
  metricDensityScore?: number | null;
  verbStrengthScore?: number | null;
  missingKeywords: string[];
  missingSkills: string[];
  weakSections: string[];
  structuralFlags?: string[];
  priorityFixes?: PriorityFix[];
  analysisType?: "JOB_MATCH" | "RESUME_QUALITY";
  industryProfile?: string;
  summaryAnalysis: string;
};

const SAMPLE_RESUME = `RAHUL SHARMA
Senior Full Stack Developer | Bengaluru, India | rahul@example.com
SUMMARY
Full-Stack Engineer with 4+ years of experience building scalable React, Next.js, TypeScript, and Node.js applications with PostgreSQL and AWS.
EXPERIENCE
Senior Software Engineer — TechFlow Systems (2023 – Present)
- Architected microservices APIs in Node.js and PostgreSQL, reducing API latency by 42% for 120k monthly active users.
- Spearheaded Next.js + TypeScript frontend migration, boosting Lighthouse performance score from 64 to 96.
- Automated CI/CD pipelines using Docker and GitHub Actions, cutting deployment errors by 60%.
EDUCATION
B.Tech in Computer Science — NIT Karnataka (2021)
SKILLS
TypeScript, React, Next.js, Node.js, PostgreSQL, Redis, Docker, AWS, REST APIs, Git`;

function ScoreRing({ score, label }: { score: number; label: string }) {
  const [displayScore, setDisplayScore] = useState(0);
  const viewSize = 160;
  const radius = (viewSize - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#f59e0b" : "#ef4444";

  useEffect(() => {
    let current = 0;
    const stepVal = Math.max(1, Math.ceil(score / 30));
    const interval = setInterval(() => {
      current += stepVal;
      if (current >= score) {
        setDisplayScore(score);
        clearInterval(interval);
      } else {
        setDisplayScore(current);
      }
    }, 20);
    return () => clearInterval(interval);
  }, [score]);

  const offset = circumference - (displayScore / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36 sm:w-44 sm:h-44">
        <svg viewBox={`0 0 ${viewSize} ${viewSize}`} className="w-full h-full -rotate-90">
          <circle
            cx={viewSize / 2}
            cy={viewSize / 2}
            r={radius}
            fill="none"
            stroke="#2A2A3A"
            strokeWidth="10"
          />
          <circle
            cx={viewSize / 2}
            cy={viewSize / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl sm:text-4xl font-bold" style={{ color }}>
            {displayScore}
          </span>
          <span className="text-xs sm:text-sm text-text-muted">/100</span>
        </div>
      </div>
      <span className="text-sm text-text-muted mt-2 font-medium">{label}</span>
    </div>
  );
}

export function FreeATSCalculatorClient() {
  const [step, setStep] = useState<"upload" | "analyzing" | "results">("upload");
  const [inputMode, setInputMode] = useState<"upload" | "paste">("upload");
  const [pastedResume, setPastedResume] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [showJdInput, setShowJdInput] = useState(false);
  const [filename, setFilename] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [atsResult, setAtsResult] = useState<PublicATSResult | null>(null);

  const analyzeResume = async (text: string) => {
    try {
      const res = await fetch("/api/public/analyze-ats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: text,
          targetRole: targetRole.trim() || undefined,
          jobDescription: jobDescription.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to analyze resume");

      setAtsResult(data);
      setStep("results");
      trackEvent("ats_analysis_completed", {
        ats_score: data.atsScore,
        keyword_match_score: data.keywordMatchScore,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong, try again");
      setStep("upload");
    }
  };

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      const validationError = validateResumeFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      setError(null);
      setLoading(true);
      trackEvent("resume_upload", { file_type: file.type || "unknown" });

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/public/parse", { method: "POST", body: formData });
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Failed to parse file");

        setPastedResume(data.text);
        setFilename(file.name);
        setStep("analyzing");
        trackEvent("ats_analysis_started");
        await analyzeResume(data.text);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong, try again");
        setStep("upload");
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [targetRole, jobDescription]
  );

  const handleAnalyzePasted = async () => {
    if (pastedResume.trim().length < 80) {
      setError("Please paste at least 80 characters of your resume (or load the sample resume).");
      return;
    }
    setError(null);
    setFilename("Pasted Resume");
    setStep("analyzing");
    trackEvent("ats_analysis_started");
    await analyzeResume(pastedResume.trim());
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
    },
    maxFiles: 1,
    disabled: loading || step !== "upload",
  });

  const reset = () => {
    setStep("upload");
    setFilename("");
    setAtsResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {step === "upload" && (
            <div className="text-center mb-10">
              <h1 className="text-4xl sm:text-5xl font-extrabold text-text-primary mb-4">
                Free ATS Resume Checker
              </h1>
              <p className="text-base sm:text-lg text-text-secondary max-w-2xl mx-auto">
                See how your resume performs against Applicant Tracking Systems across tech, finance, operations, and fresher roles — instant score, no signup required.
              </p>
            </div>
          )}

          {step === "upload" && (
            <div className="max-w-3xl mx-auto space-y-4">
              {/* Optional Target Role / Job Description Context */}
              <div className="p-4 rounded-2xl border border-border bg-surface space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-text-primary">
                    <Target className="w-4 h-4 text-accent shrink-0" />
                    <span>Optional: Match Against Target Role or Job Description</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowJdInput((v) => !v)}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    {showJdInput ? "Hide JD field" : "+ Paste Job Description"}
                  </button>
                </div>

                <Input
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="Optional target role (e.g. Software Engineer, Data Analyst, Marketing Manager) — leave blank for universal check"
                  className="text-xs bg-surface-elevated"
                />

                {showJdInput && (
                  <Textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job description here to score exact keyword & skill match..."
                    rows={4}
                    className="text-xs bg-surface-elevated leading-relaxed"
                  />
                )}
              </div>

              {/* Upload vs Paste Switcher */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex rounded-xl border border-border bg-surface p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setInputMode("upload");
                      setError(null);
                    }}
                    className={cn(
                      "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
                      inputMode === "upload"
                        ? "bg-accent text-white shadow-sm"
                        : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    <Upload className="w-3.5 h-3.5" /> Upload Resume File
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputMode("paste");
                      setError(null);
                    }}
                    className={cn(
                      "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
                      inputMode === "paste"
                        ? "bg-accent text-white shadow-sm"
                        : "text-text-secondary hover:text-text-primary"
                    )}
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" /> Paste Text
                  </button>
                </div>

                {inputMode === "paste" && (
                  <button
                    type="button"
                    onClick={() => {
                      setPastedResume(SAMPLE_RESUME);
                      setError(null);
                    }}
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    Try Sample Resume
                  </button>
                )}
              </div>

              {inputMode === "upload" ? (
                <div
                  {...getRootProps()}
                  className={cn(
                    "border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-200",
                    isDragActive
                      ? "border-accent bg-accent/10 shadow-glow"
                      : "border-border hover:border-accent/50 hover:bg-accent/5"
                  )}
                >
                  <input {...getInputProps()} />
                  <div className="mx-auto w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center mb-5">
                    <Upload className={cn("w-8 h-8 text-accent", loading && "animate-pulse")} />
                  </div>
                  <p className="text-lg sm:text-xl font-semibold text-text-primary mb-2">
                    {loading ? "Reading your resume..." : isDragActive ? "Drop your resume here" : "Drag & drop your resume (or click to browse)"}
                  </p>
                  <p className="text-xs sm:text-sm text-text-muted">PDF, DOCX, or TXT — max 5MB</p>
                </div>
              ) : (
                <div className="p-5 rounded-2xl border border-border bg-surface space-y-3">
                  <Textarea
                    value={pastedResume}
                    onChange={(e) => setPastedResume(e.target.value)}
                    placeholder="Paste your resume text here (summary, work experience, skills, education)..."
                    rows={8}
                    className="text-xs bg-surface-elevated leading-relaxed"
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-[11px] text-text-muted">
                      {pastedResume.trim().length} characters {pastedResume.trim().length < 80 ? "(min 80)" : "ready"}
                    </span>
                    <Button
                      type="button"
                      onClick={handleAnalyzePasted}
                      disabled={loading || pastedResume.trim().length < 80}
                      className="bg-accent hover:bg-accent-hover text-white font-bold text-xs gap-1.5 w-full sm:w-auto"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Run Free ATS Check
                    </Button>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-danger/10 border border-danger/30 text-danger rounded-xl p-4 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                  {inputMode === "upload" && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setInputMode("paste");
                        setError(null);
                      }}
                      className="shrink-0 border-danger/40 text-danger hover:bg-danger/10 text-xs font-semibold"
                    >
                      Paste Text Instead →
                    </Button>
                  )}
                </div>
              )}

              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { icon: CheckCircle2, title: "Instant Results", desc: "Get your ATS score in seconds" },
                  { icon: Sparkles, title: "ATS V2 Engine", desc: "Real rubric across keywords, format & metrics" },
                  { icon: Lock, title: "100% Private", desc: "Your data stays secure and temporary" },
                ].map((item, i) => (
                  <div key={i} className="p-6 rounded-xl border border-border bg-surface-elevated">
                    <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
                      <item.icon className="w-5 h-5 text-accent" />
                    </div>
                    <h3 className="font-semibold text-text-primary mb-1">{item.title}</h3>
                    <p className="text-sm text-text-muted">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === "analyzing" && (
            <div className="text-center py-20">
              <div className="w-20 h-20 rounded-full border-4 border-border border-t-accent mx-auto mb-6 animate-spin"></div>
              <h2 className="text-2xl font-bold text-text-primary mb-2">
                Analyzing your resume...
              </h2>
              <p className="text-text-muted text-sm">
                Scanning formatting, action verbs, quantifiable metrics, and role keywords
              </p>
            </div>
          )}

          {step === "results" && atsResult && (
            <div className="space-y-8">
              <div className="text-center mb-8 space-y-3">
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <Badge variant="outline" className="text-xs border-accent/40 text-accent bg-accent/10">
                    {atsResult.analysisType === "JOB_MATCH" ? "Targeted JD Match" : "Universal Resume Quality"}
                  </Badge>
                  {atsResult.industryProfile && (
                    <Badge variant="outline" className="text-xs border-indigo-500/40 text-indigo-400 bg-indigo-500/10">
                      Domain: {INDUSTRY_PROFILE_LABELS[atsResult.industryProfile] || atsResult.industryProfile}
                    </Badge>
                  )}
                  {filename && (
                    <Badge variant="secondary" className="text-xs">
                      {filename}
                    </Badge>
                  )}
                </div>
                <h2 className="text-3xl font-bold text-text-primary">
                  Your ATS Score
                </h2>
                {atsResult.summaryAnalysis && (
                  <p className="text-sm text-text-secondary max-w-2xl mx-auto select-text">
                    {atsResult.summaryAnalysis}
                  </p>
                )}
                <div className="flex justify-center pt-2">
                  <ShareATSModal
                    score={atsResult.atsScore}
                    keywordScore={atsResult.keywordMatchScore}
                    skillsScore={atsResult.skillsMatchScore}
                    readabilityScore={atsResult.readabilityScore}
                    formattingScore={atsResult.formatScore}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
                <div className="flex flex-col items-center">
                  <ScoreRing score={atsResult.atsScore} label="ATS Compatibility" />
                  <div className="grid grid-cols-2 gap-4 mt-8 w-full max-w-sm">
                    {[
                      { label: "Keywords", score: atsResult.keywordMatchScore },
                      { label: "Skills", score: atsResult.skillsMatchScore },
                      { label: "Readability", score: atsResult.readabilityScore },
                      { label: "Format", score: atsResult.formatScore },
                    ].map((s) => (
                      <div key={s.label} className="p-4 rounded-xl border border-border bg-surface">
                        <div className="text-xs text-text-muted uppercase tracking-wider mb-1">{s.label}</div>
                        <div className="text-2xl font-bold text-text-primary">{s.score}%</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  {atsResult.priorityFixes && atsResult.priorityFixes.length > 0 && (
                    <div className="p-6 rounded-2xl border border-border bg-surface-elevated space-y-3">
                      <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-accent" /> Top Priority Fixes
                      </h3>
                      <div className="space-y-3">
                        {atsResult.priorityFixes.map((fix) => (
                          <div key={fix.rank} className="p-3.5 rounded-xl bg-surface border border-border space-y-1">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-xs font-bold text-text-primary">
                                #{fix.rank} {fix.title}
                              </span>
                              <Badge
                                variant={fix.estimatedImpact === "HIGH" ? "danger" : "warning"}
                                className="text-[10px]"
                              >
                                {fix.estimatedImpact} IMPACT
                              </Badge>
                            </div>
                            <p className="text-xs text-text-secondary leading-relaxed select-text">
                              {fix.recommendation}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {atsResult.missingKeywords && atsResult.missingKeywords.length > 0 && (
                    <div className="p-6 rounded-2xl border border-border bg-surface-elevated space-y-3">
                      <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-warning" /> Missing / Recommended Keywords
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {atsResult.missingKeywords.map((kw) => (
                          <Badge key={kw} variant="outline" className="text-xs border-warning/40 text-warning bg-warning/10 select-text">
                            {kw}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {atsResult.weakSections && atsResult.weakSections.length > 0 && (
                    <div className="p-6 rounded-2xl border border-border bg-surface-elevated">
                      <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-danger" /> Structure &amp; Formatting Alerts
                      </h3>
                      <div className="space-y-3">
                        {atsResult.weakSections.slice(0, 4).map((section, i) => (
                          <div key={i} className="flex items-start gap-3 text-sm">
                            <X className="w-4 h-4 text-danger mt-0.5 shrink-0" />
                            <span className="text-text-secondary">{section}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <CareerSponsorBanner
                variant="dual-banner"
                missingKeywords={atsResult.missingKeywords}
                className="mt-8"
              />

              <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-accent/10 via-accent/5 to-accent/10 border border-accent/30 text-center">
                <h3 className="text-2xl font-bold text-text-primary mb-3">
                  Unlock the Full AI Optimization Report
                </h3>
                <p className="text-text-secondary mb-8 max-w-xl mx-auto text-sm">
                  Get AI-rewritten bullets, full job description match, recruiter eye-screen simulation, and clean PDF/DOCX downloads.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-3xl mx-auto">
                  {[
                    { title: "AI Improved Resume", icon: Sparkles },
                    { title: "Job Match Score", icon: CheckCircle2 },
                    { title: "Download PDF / DOCX", icon: FileText },
                  ].map((f) => (
                    <div key={f.title} className="p-4 rounded-xl border border-border bg-surface flex items-center gap-3 justify-center">
                      <Lock className="w-5 h-5 text-accent shrink-0" />
                      <span className="font-medium text-text-primary text-sm">{f.title}</span>
                    </div>
                  ))}
                </div>

                <Link href="/signup">
                  <Button className="h-12 sm:h-14 px-8 sm:px-10 text-base sm:text-lg font-semibold">
                    Create Free Account <ChevronRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </div>

              <div className="text-center">
                <button
                  onClick={reset}
                  className="text-sm text-text-muted hover:text-text-secondary underline"
                >
                  Check another resume
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
