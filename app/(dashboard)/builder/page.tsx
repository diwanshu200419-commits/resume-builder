"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Layout,
  User,
  Briefcase,
  GraduationCap,
  Code,
  Eye,
  Sparkles,
  Plus,
  Trash2,
  Cloud,
  Check,
  Loader2,
  Printer,
  FileDown,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ResumeData,
  ResumeExperience,
  ResumeEducation,
  DEFAULT_RESUME_DATA,
  loadResumeDraft,
  saveResumeDraftToCloud,
  formatResumeToText,
} from "@/lib/resume/draft-sync";

export default function ResumeBuilderPage() {
  const [resumeData, setResumeData] = useState<ResumeData>(DEFAULT_RESUME_DATA);
  const [userId, setUserId] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<"saved" | "saving" | "offline" | "error">("saved");
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [aiLoadingIdx, setAiLoadingIdx] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [builderNotice, setBuilderNotice] = useState<{ message: string; upgrade?: boolean } | null>(null);

  const supabase = createClient();
  const isInitialMount = useRef(true);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize draft and authentication
  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!mounted) return;

        const currentUserId = user?.id || null;
        setUserId(currentUserId);

        const loadedDraft = await loadResumeDraft(supabase, currentUserId);
        if (mounted && loadedDraft) {
          setResumeData(loadedDraft);
        }
      } catch (err) {
        console.warn("[ResumeBuilder] Init error:", err);
      }
    }

    init();

    return () => {
      mounted = false;
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);

  // Debounced cloud autosave
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    setSyncStatus("saving");

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await saveResumeDraftToCloud(supabase, userId, resumeData);
        setSyncStatus(res.success ? (userId ? "saved" : "offline") : "error");
      } catch {
        setSyncStatus("error");
      }
    }, 1000);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [resumeData, userId]);

  // Field update helpers
  const updatePersonal = (field: keyof typeof resumeData.personal, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: value },
    }));
  };

  const updateExperience = (idx: number, field: keyof ResumeExperience, value: string) => {
    setResumeData((prev) => {
      const nextExp = [...prev.experiences];
      nextExp[idx] = { ...nextExp[idx], [field]: value };
      return { ...prev, experiences: nextExp };
    });
  };

  const addExperience = () => {
    const newExp: ResumeExperience = {
      id: `exp-${Date.now()}`,
      company: "Company Name",
      role: "Job Title",
      duration: "2024 - Present",
      bullets: "- Led development of key features improving productivity.\n- Collaborated with cross-functional teams to deliver on milestones.",
    };
    setResumeData((prev) => ({
      ...prev,
      experiences: [...prev.experiences, newExp],
    }));
  };

  const removeExperience = (idx: number) => {
    setResumeData((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((_, i) => i !== idx),
    }));
  };

  const updateEducation = (idx: number, field: keyof ResumeEducation, value: string) => {
    setResumeData((prev) => {
      const nextEdu = [...prev.educations];
      nextEdu[idx] = { ...nextEdu[idx], [field]: value };
      return { ...prev, educations: nextEdu };
    });
  };

  const addEducation = () => {
    const newEdu: ResumeEducation = {
      id: `edu-${Date.now()}`,
      school: "University / Institution",
      degree: "Degree / Certification",
      duration: "Graduation Year",
    };
    setResumeData((prev) => ({
      ...prev,
      educations: [...prev.educations, newEdu],
    }));
  };

  const removeEducation = (idx: number) => {
    setResumeData((prev) => ({
      ...prev,
      educations: prev.educations.filter((_, i) => i !== idx),
    }));
  };

  const handleAIImproveBullet = async (idx: number) => {
    setAiLoadingIdx(idx);
    setBuilderNotice(null);
    try {
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: resumeData.experiences[idx].bullets,
          type: "improve",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBuilderNotice({
          message: data.error || "AI Bullet Rewriter requires a Pro or higher subscription.",
          upgrade: res.status === 403,
        });
        return;
      }
      if (data.optimizedText) {
        updateExperience(idx, "bullets", data.optimizedText);
      }
    } catch {
      setBuilderNotice({ message: "Unable to connect to AI bullet optimizer right now." });
    } finally {
      setAiLoadingIdx(null);
    }
  };

  // Direct PDF Download via /api/download/pdf
  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const content = formatResumeToText(resumeData);
      const res = await fetch("/api/download/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          candidateName: resumeData.personal.name,
          jobTitle: resumeData.personal.title,
        }),
      });

      if (!res.ok) {
        throw new Error("PDF generation failed");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const firstName = resumeData.personal.name.split(" ")[0] || "VayloAI";
      a.download = `${firstName}-Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.warn("Direct PDF export failed, falling back to print view:", err);
      window.print();
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto py-4 sm:py-8 space-y-6 print:p-0 print:bg-white print:text-black">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-text-primary flex items-center gap-2">
              <Layout className="w-7 h-7 text-accent" />
              AI Resume Builder
            </h1>

            {/* Cloud Sync Status Pill */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                syncStatus === "saved"
                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                  : syncStatus === "saving"
                  ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                  : syncStatus === "offline"
                  ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                  : "bg-rose-500/10 text-rose-600 border-rose-500/20"
              }`}
            >
              {syncStatus === "saving" && <Loader2 className="w-3 h-3 animate-spin" />}
              {syncStatus === "saved" && <Check className="w-3 h-3" />}
              {syncStatus === "offline" && <Cloud className="w-3 h-3" />}
              {syncStatus === "saved"
                ? "Saved to Cloud"
                : syncStatus === "saving"
                ? "Saving..."
                : syncStatus === "offline"
                ? "Saved locally"
                : "Sync error"}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            Build and refine an ATS-optimized, persistent resume with live cloud sync and AI enhancements.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          {/* Mobile View Toggle Segment */}
          <div className="flex lg:hidden rounded-xl bg-surface-elevated p-1 border border-border">
            <button
              onClick={() => setActiveTab("edit")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === "edit"
                  ? "bg-accent text-white shadow-sm"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Edit Form
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                activeTab === "preview"
                  ? "bg-accent text-white shadow-sm"
                  : "text-text-muted hover:text-text-primary"
              }`}
            >
              Live Preview
            </button>
          </div>

          <Button
            variant="outline"
            asChild
            className="gap-1.5 text-xs font-bold border-accent/40 text-accent hover:bg-accent/10"
            title="Generate a full template for any career role"
          >
            <Link href="/ai-resume-generator">
              <Sparkles className="w-3.5 h-3.5 text-accent" /> AI Role Generator
            </Link>
          </Button>

          <Button
            variant="outline"
            onClick={handlePrint}
            className="gap-1.5 text-xs font-bold"
            title="Open browser print dialog"
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </Button>

          <Button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="gap-2 text-xs font-bold bg-accent hover:bg-accent-hover text-white shadow-sm"
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileDown className="w-4 h-4" />
            )}
            Download PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
        {builderNotice && (
          <div className="lg:col-span-2 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 print:hidden">
            <span>{builderNotice.message}</span>
            <div className="flex items-center gap-2 shrink-0">
              {builderNotice.upgrade && (
                <Link href="/pricing">
                  <Button size="sm" className="bg-accent hover:bg-accent-hover text-white text-xs font-bold h-8">
                    Upgrade Plan
                  </Button>
                </Link>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setBuilderNotice(null)}
                className="text-xs h-8 text-text-muted hover:text-text-primary"
              >
                Dismiss
              </Button>
            </div>
          </div>
        )}
        {/* Editor Form Panel */}
        <div
          className={`space-y-6 print:hidden ${
            activeTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* Templates */}
          <Card className="border-border bg-surface">
            <CardHeader className="py-3">
              <CardTitle className="text-sm font-bold text-text-primary">
                Choose Resume Style
              </CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2 flex-wrap pb-4">
              {["Minimalist", "Developer", "Executive", "Creative"].map((t) => (
                <Button
                  key={t}
                  variant={resumeData.template === t ? "default" : "outline"}
                  onClick={() => setResumeData((p) => ({ ...p, template: t }))}
                  size="sm"
                  className="text-xs font-semibold"
                >
                  {t}
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Personal Info */}
          <Card className="border-border bg-surface">
            <CardHeader className="py-3">
              <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                <User className="w-4 h-4 text-accent" /> Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs">Full Name</Label>
                  <Input
                    value={resumeData.personal.name}
                    onChange={(e) => updatePersonal("name", e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Target Job Title</Label>
                  <Input
                    value={resumeData.personal.title}
                    onChange={(e) => updatePersonal("title", e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs">Email</Label>
                  <Input
                    value={resumeData.personal.email}
                    onChange={(e) => updatePersonal("email", e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Phone</Label>
                  <Input
                    value={resumeData.personal.phone}
                    onChange={(e) => updatePersonal("phone", e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Location</Label>
                  <Input
                    value={resumeData.personal.location}
                    onChange={(e) => updatePersonal("location", e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Professional Summary</Label>
                <Textarea
                  value={resumeData.personal.summary}
                  onChange={(e) => updatePersonal("summary", e.target.value)}
                  className="text-xs"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Work Experience (Multi-Position Support) */}
          <Card className="border-border bg-surface">
            <CardHeader className="py-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-accent" /> Work Experience
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={addExperience}
                className="text-xs font-semibold gap-1 text-accent hover:text-accent-hover h-7 px-2"
              >
                <Plus className="w-3.5 h-3.5" /> Add Position
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {resumeData.experiences.map((exp, idx) => (
                <div
                  key={exp.id || idx}
                  className="space-y-3 pt-3 first:pt-0 border-t first:border-t-0 border-border"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-text-secondary">
                      Position #{idx + 1}
                    </span>
                    {resumeData.experiences.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeExperience(idx)}
                        className="text-rose-500 hover:text-rose-600 h-6 px-1.5"
                        title="Remove position"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Company</Label>
                      <Input
                        value={exp.company}
                        onChange={(e) => updateExperience(idx, "company", e.target.value)}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Role</Label>
                      <Input
                        value={exp.role}
                        onChange={(e) => updateExperience(idx, "role", e.target.value)}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Duration</Label>
                      <Input
                        value={exp.duration}
                        onChange={(e) => updateExperience(idx, "duration", e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center mb-1">
                      <Label className="text-xs">Bullet Points</Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAIImproveBullet(idx)}
                        disabled={aiLoadingIdx === idx}
                        className="text-accent hover:text-accent-hover text-xs gap-1 h-7 px-2"
                      >
                        {aiLoadingIdx === idx ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Sparkles className="w-3 h-3" />
                        )}
                        AI Refine Bullet Points
                      </Button>
                    </div>
                    <Textarea
                      value={exp.bullets}
                      onChange={(e) => updateExperience(idx, "bullets", e.target.value)}
                      rows={3}
                      className="text-xs font-mono"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Education (Multi-Degree Support) */}
          <Card className="border-border bg-surface">
            <CardHeader className="py-3 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-accent" /> Education
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={addEducation}
                className="text-xs font-semibold gap-1 text-accent hover:text-accent-hover h-7 px-2"
              >
                <Plus className="w-3.5 h-3.5" /> Add Degree
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {resumeData.educations.map((edu, idx) => (
                <div
                  key={edu.id || idx}
                  className="space-y-3 pt-3 first:pt-0 border-t first:border-t-0 border-border"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-text-secondary">
                      Degree #{idx + 1}
                    </span>
                    {resumeData.educations.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeEducation(idx)}
                        className="text-rose-500 hover:text-rose-600 h-6 px-1.5"
                        title="Remove degree"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Institution</Label>
                      <Input
                        value={edu.school}
                        onChange={(e) => updateEducation(idx, "school", e.target.value)}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Degree</Label>
                      <Input
                        value={edu.degree}
                        onChange={(e) => updateEducation(idx, "degree", e.target.value)}
                        className="text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Duration</Label>
                      <Input
                        value={edu.duration}
                        onChange={(e) => updateEducation(idx, "duration", e.target.value)}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Technical Skills */}
          <Card className="border-border bg-surface">
            <CardHeader className="py-3">
              <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                <Code className="w-4 h-4 text-accent" /> Technical Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <Input
                value={resumeData.skills}
                onChange={(e) =>
                  setResumeData((prev) => ({ ...prev, skills: e.target.value }))
                }
                className="text-xs"
              />
            </CardContent>
          </Card>
        </div>

        {/* Live Resume Sheet Preview Panel */}
        <div
          className={`lg:sticky lg:top-6 space-y-3 ${
            activeTab === "edit" ? "hidden lg:block" : "block"
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-accent" /> Live ATS Preview ({resumeData.template})
            </span>
            <span className="text-[10px] font-mono text-text-muted">A4 Paper View</span>
          </div>

          <div className="bg-surface-elevated p-3 sm:p-6 rounded-2xl border border-border shadow-xl overflow-x-auto flex justify-center">
            <div
              className={`w-full max-w-[800px] bg-white text-black p-6 sm:p-10 rounded-xl shadow-xl space-y-5 h-auto print:border-none print:shadow-none print:p-0 ${
                resumeData.template === "Developer"
                  ? "font-mono border-t-4 border-indigo-600"
                  : resumeData.template === "Executive"
                  ? "font-serif border-t-4 border-slate-800"
                  : resumeData.template === "Creative"
                  ? "font-sans border-t-4 border-teal-500"
                  : "font-sans"
              }`}
            >
              {/* Header Info */}
              <div
                className={`space-y-1.5 pb-4 border-b ${
                  resumeData.template === "Executive"
                    ? "text-left border-slate-300"
                    : "text-center border-gray-300"
                }`}
              >
                <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight leading-tight">
                  {resumeData.personal.name || "Full Name"}
                </h2>
                <p
                  className={`text-xs sm:text-sm font-bold tracking-wide uppercase ${
                    resumeData.template === "Developer"
                      ? "text-indigo-600"
                      : resumeData.template === "Creative"
                      ? "text-teal-600"
                      : "text-indigo-700"
                  }`}
                >
                  {resumeData.personal.title || "Target Role"}
                </p>
                <p className="text-[11px] sm:text-xs text-gray-600">
                  {resumeData.personal.email}
                  {resumeData.personal.phone && ` • ${resumeData.personal.phone}`}
                  {resumeData.personal.location && ` • ${resumeData.personal.location}`}
                </p>
              </div>

              {/* Profile Summary */}
              {resumeData.personal.summary && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-200 pb-1">
                    Professional Profile
                  </h3>
                  <p className="text-xs text-gray-700 leading-relaxed">
                    {resumeData.personal.summary}
                  </p>
                </div>
              )}

              {/* Professional Experience */}
              {resumeData.experiences.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-200 pb-1">
                    Work Experience
                  </h3>
                  {resumeData.experiences.map((exp, i) => (
                    <div key={exp.id || i} className="space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-1 text-xs font-bold text-gray-900">
                        <span>
                          {exp.role || "Role"} — {exp.company || "Company"}
                        </span>
                        <span className="font-normal text-gray-500">{exp.duration}</span>
                      </div>
                      <div className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed pl-2 border-l-2 border-indigo-500/30">
                        {exp.bullets}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Education */}
              {resumeData.educations.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-200 pb-1">
                    Education
                  </h3>
                  {resumeData.educations.map((edu, i) => (
                    <div key={edu.id || i} className="flex flex-wrap items-baseline justify-between gap-1 text-xs font-bold text-gray-900">
                      <span>
                        {edu.degree || "Degree"} — {edu.school || "School"}
                      </span>
                      <span className="font-normal text-gray-500">{edu.duration}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Technical Skills */}
              {resumeData.skills && (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 border-b border-gray-200 pb-1">
                    Technical Skills
                  </h3>
                  <p className="text-xs text-gray-700">{resumeData.skills}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
