"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Compass,
  Loader2,
  Sparkles,
  GraduationCap,
  Briefcase,
  Clock,
  Award,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Trash2,
  Bookmark,
  CalendarClock,
  Lock,
  ArrowRight,
  Wand2,
} from "lucide-react";
import {
  ROADMAP_FIELD_PRESETS,
  GENERAL_FALLBACK_PRESET,
  type RoadmapResult,
} from "@/lib/roadmap-engine";

interface SavedRoadmapEntry {
  id: string;
  createdAt: string;
  roadmap: RoadmapResult;
  completedSteps: string[];
}

const STORAGE_KEY = "vaylo-saved-roadmaps-v1";

const ALL_FIELD_OPTIONS = [
  { id: "auto", label: "Auto-Detect (Any Profession / Exam)", shortLabel: "Auto-Detect" },
  ...ROADMAP_FIELD_PRESETS.map((p) => ({ id: p.id, label: p.label, shortLabel: p.shortLabel })),
  { id: GENERAL_FALLBACK_PRESET.id, label: GENERAL_FALLBACK_PRESET.label, shortLabel: GENERAL_FALLBACK_PRESET.shortLabel },
];

export default function CareerRoadmapPage() {
  const [selectedField, setSelectedField] = useState<string>("auto");
  const [targetRole, setTargetRole] = useState("");
  const [dreamCompany, setDreamCompany] = useState("");
  const [currentSkills, setCurrentSkills] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Entry Level");
  const [goalFocus, setGoalFocus] = useState("Job Switch & Interview Prep");
  const [weeklyHours, setWeeklyHours] = useState("10–15 hrs/week");

  const [roadmap, setRoadmap] = useState<RoadmapResult | null>(null);
  const [activeSavedId, setActiveSavedId] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [savedRoadmaps, setSavedRoadmaps] = useState<SavedRoadmapEntry[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upgradeRequired, setUpgradeRequired] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  // Hydrate saved roadmaps + check access tier quietly
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedRoadmapEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSavedRoadmaps(parsed);
          setActiveSavedId(parsed[0].id);
          setRoadmap(parsed[0].roadmap);
          setCompletedSteps(Array.isArray(parsed[0].completedSteps) ? parsed[0].completedSteps : []);
        }
      }
    } catch {}

    fetch("/api/ai/roadmap")
      .then((r) => (r.ok ? r.json() : null))
      .then((info) => {
        if (info && info.authenticated && info.allowed === false) {
          setUpgradeRequired(true);
        }
      })
      .catch(() => {});
  }, []);

  const activePreset = useMemo(() => {
    if (selectedField === "auto") return ROADMAP_FIELD_PRESETS[0];
    return (
      ROADMAP_FIELD_PRESETS.find((p) => p.id === selectedField) || GENERAL_FALLBACK_PRESET
    );
  }, [selectedField]);

  const dynamicPlaceholders = useMemo(() => {
    if (selectedField === "auto") {
      return {
        role: "e.g. Chartered Accountant, Nurse, Civil Engineer, Software Engineer",
        org: "Optional (e.g. Deloitte, AIIMS, L&T, Google, UPSC CSE)",
        skills: "e.g. Financial Modeling, Patient Triage, AutoCAD, or React",
      };
    }
    return {
      role: `e.g. ${activePreset.sampleRole}`,
      org: `Optional (e.g. ${activePreset.sampleOrg})`,
      skills: `e.g. ${activePreset.sampleSkills}`,
    };
  }, [selectedField, activePreset]);

  const persistHistory = (nextList: SavedRoadmapEntry[]) => {
    setSavedRoadmaps(nextList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    } catch {}
  };

  const handleUseExample = () => {
    const preset = selectedField === "auto" ? ROADMAP_FIELD_PRESETS[3] : activePreset;
    setTargetRole(preset.sampleRole);
    setDreamCompany(preset.sampleOrg.split(",")[0].trim());
    setCurrentSkills(preset.sampleSkills);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!targetRole.trim()) {
      setError("Please enter your target role, profession, or exam.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentSkills,
          targetRole,
          dreamCompany,
          experienceLevel,
          field: selectedField,
          goalFocus,
          weeklyHours,
        }),
      });
      const data = await res.json();

      if (res.status === 403) {
        setUpgradeRequired(true);
        setError(data.error || "AI Career Roadmap requires a Pro, Premium, or Career Pack plan.");
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "Could not generate roadmap");
      }

      const result = data as RoadmapResult;
      const newId = `rm_${Date.now()}`;
      const newEntry: SavedRoadmapEntry = {
        id: newId,
        createdAt: new Date().toISOString(),
        roadmap: result,
        completedSteps: [],
      };

      const nextList = [newEntry, ...savedRoadmaps].slice(0, 8);
      persistHistory(nextList);

      setUpgradeRequired(false);
      setActiveSavedId(newId);
      setRoadmap(result);
      setCompletedSteps([]);
    } catch (err: any) {
      setError(err.message || "Failed to generate career roadmap");
    } finally {
      setLoading(false);
    }
  };

  const toggleStepCompletion = (stepKey: string) => {
    const nextSteps = completedSteps.includes(stepKey)
      ? completedSteps.filter((s) => s !== stepKey)
      : [...completedSteps, stepKey];
    setCompletedSteps(nextSteps);

    if (activeSavedId) {
      const updated = savedRoadmaps.map((entry) =>
        entry.id === activeSavedId ? { ...entry, completedSteps: nextSteps } : entry
      );
      persistHistory(updated);
    }
  };

  const handleSelectSaved = (entry: SavedRoadmapEntry) => {
    setActiveSavedId(entry.id);
    setRoadmap(entry.roadmap);
    setCompletedSteps(Array.isArray(entry.completedSteps) ? entry.completedSteps : []);
    setError(null);
  };

  const handleDeleteSaved = (id: string) => {
    const filtered = savedRoadmaps.filter((item) => item.id !== id);
    persistHistory(filtered);
    if (activeSavedId === id) {
      if (filtered.length > 0) {
        setActiveSavedId(filtered[0].id);
        setRoadmap(filtered[0].roadmap);
        setCompletedSteps(filtered[0].completedSteps || []);
      } else {
        setActiveSavedId(null);
        setRoadmap(null);
        setCompletedSteps([]);
      }
    }
  };

  const handleCopyMarkdown = async () => {
    if (!roadmap) return;
    const lines: string[] = [
      `# Career Roadmap: ${roadmap.target_role_resolved} (${roadmap.target_org_resolved})`,
      `Field: ${roadmap.detected_field} | Timeline: ${roadmap.timeline}`,
      `Weekly Study Rhythm: ${roadmap.weekly_rhythm}`,
      "",
      "## Learning Milestones",
    ];
    for (const phase of roadmap.learning_roadmap || []) {
      lines.push(`### ${phase.title} (${phase.duration})`);
      lines.push(`- Core Skills: ${(phase.skills_to_learn || []).join(", ")}`);
      for (const step of phase.action_steps || []) {
        lines.push(`  - [ ] ${step}`);
      }
      lines.push("");
    }
    lines.push(`## ${roadmap.deliverables_heading || "Applied Deliverables"}`);
    for (const proj of roadmap.projects || []) {
      lines.push(`- **${proj.title}** (${proj.difficulty}): ${proj.description} [${(proj.tech_stack || []).join(", ")}]`);
    }
    if (roadmap.certifications?.length) {
      lines.push("", "## Certifications & Credentials", ...roadmap.certifications.map((c) => `- ${c}`));
    }
    if (roadmap.courses?.length) {
      lines.push("", "## Recommended Courses & Syllabus", ...roadmap.courses.map((c) => `- ${c}`));
    }

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 2000);
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = lines.join("\n");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setCopiedMarkdown(true);
        setTimeout(() => setCopiedMarkdown(false), 2000);
      } catch {}
    }
  };

  const handleResetProgress = () => {
    setCompletedSteps([]);
    if (activeSavedId) {
      const updated = savedRoadmaps.map((entry) =>
        entry.id === activeSavedId ? { ...entry, completedSteps: [] } : entry
      );
      persistHistory(updated);
    }
  };

  const totalActionSteps = useMemo(() => {
    if (!roadmap?.learning_roadmap) return 0;
    return roadmap.learning_roadmap.reduce(
      (sum, phase) => sum + (Array.isArray(phase.action_steps) ? phase.action_steps.length : 0),
      0
    );
  }, [roadmap]);

  const progressPct = totalActionSteps > 0 ? Math.round((completedSteps.length / totalActionSteps) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto py-6 sm:py-10 space-y-6 text-text-primary min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-bold mb-2">
            <Compass className="w-3.5 h-3.5" /> Multi-Field Career Planner • Tech, Medical, Finance, Core Engg, Govt &amp; More
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary flex items-center gap-2.5 tracking-tight">
            AI Career Roadmap
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Generate a structured timeline, certifications, real-world deliverables, and study rhythm tailored to your exact profession or exam.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUseExample}
          className="gap-1.5 text-xs font-semibold border-border text-text-primary hover:bg-surface-elevated shrink-0 w-fit"
        >
          <Wand2 className="w-3.5 h-3.5 text-accent" /> Try Sample Role
        </Button>
      </div>

      {/* Field Preset Quick-Pick Bar */}
      <div className="space-y-2">
        <div className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Select Career Field (or Auto-Detect)
        </div>
        <div className="flex sm:flex-wrap gap-1.5 overflow-x-auto pb-1.5 sm:pb-0 scrollbar-none">
          {ALL_FIELD_OPTIONS.map((f) => {
            const active = selectedField === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedField(f.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shrink-0 ${
                  active
                    ? "bg-accent text-white border-accent shadow-sm"
                    : "bg-surface border-border text-text-secondary hover:text-text-primary hover:border-border-active"
                }`}
              >
                {f.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Free Tier Upgrade Callout */}
      {upgradeRequired && (
        <div className="p-4 sm:p-5 rounded-2xl border border-amber-500/35 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">Unlock AI Career Roadmap Planner</h3>
              <p className="text-xs text-text-secondary mt-0.5">
                Custom multi-phase career roadmaps require Pro (₹99/mo), Premium (₹299/mo), or Career Pack (₹499 lifetime).
              </p>
            </div>
          </div>
          <Link href="/pricing" className="shrink-0">
            <Button size="sm" className="bg-accent hover:bg-accent-hover text-white font-bold text-xs gap-1.5 w-full sm:w-auto">
              Upgrade Plan <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
        {/* Left Column: Config Form + Saved History */}
        <div className="space-y-4 min-w-0">
          <Card className="border-border bg-surface shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-text-primary">Configure Your Goal</CardTitle>
              <CardDescription className="text-xs">Tell VayloAI your role, field, and pace.</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleGenerate();
                }}
                className="space-y-4"
              >
              <div className="space-y-1.5">
                <Label htmlFor="fieldSelect">Industry / Profession Field</Label>
                <select
                  id="fieldSelect"
                  value={selectedField}
                  onChange={(e) => setSelectedField(e.target.value)}
                  className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-base sm:text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                >
                  {ALL_FIELD_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="targetRole">Target Role / Exam *</Label>
                <Input
                  id="targetRole"
                  placeholder={dynamicPlaceholders.role}
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="bg-surface-elevated border-border text-text-primary placeholder:text-text-muted text-base sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dreamCompany">Target Company / Organization (Optional)</Label>
                <Input
                  id="dreamCompany"
                  placeholder={dynamicPlaceholders.org}
                  value={dreamCompany}
                  onChange={(e) => setDreamCompany(e.target.value)}
                  className="bg-surface-elevated border-border text-text-primary placeholder:text-text-muted text-base sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="currentSkills">Current Skills / Qualifications (Optional)</Label>
                <Input
                  id="currentSkills"
                  placeholder={dynamicPlaceholders.skills}
                  value={currentSkills}
                  onChange={(e) => setCurrentSkills(e.target.value)}
                  className="bg-surface-elevated border-border text-text-primary placeholder:text-text-muted text-base sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="exp">Experience Level</Label>
                  <select
                    id="exp"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-base sm:text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                  >
                    <option value="Entry Level">Entry Level / Student</option>
                    <option value="Career Switcher">Career Switcher / Pivot</option>
                    <option value="Mid Level">Mid Level (1–3 years)</option>
                    <option value="Senior Level">Senior Level (3+ years)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="goalFocus">Goal Focus</Label>
                  <select
                    id="goalFocus"
                    value={goalFocus}
                    onChange={(e) => setGoalFocus(e.target.value)}
                    className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-base sm:text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                  >
                    <option value="Job Switch & Interview Prep">Job Switch &amp; Interview Prep</option>
                    <option value="First Job / Campus Placement">First Job / Fresh Graduate</option>
                    <option value="Promotion & Leadership">Skill Up &amp; Promotion</option>
                    <option value="Exam / License / Certification">Competitive Exam / License Prep</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="weeklyHours">Weekly Study Time</Label>
                  <select
                    id="weeklyHours"
                    value={weeklyHours}
                    onChange={(e) => setWeeklyHours(e.target.value)}
                    className="w-full bg-surface-elevated border border-border rounded-lg px-3 py-2 text-base sm:text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                  >
                    <option value="5–7 hrs/week">5–7 hrs/week (Working Full-Time)</option>
                    <option value="10–15 hrs/week">10–15 hrs/week (Balanced Pace)</option>
                    <option value="20+ hrs/week">20+ hrs/week (Accelerated Sprint)</option>
                  </select>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-accent hover:bg-accent-hover text-white gap-2 font-bold h-11 rounded-xl shadow-md"
                disabled={loading || !targetRole.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Mapping Your Field Roadmap...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Generate Career Roadmap
                  </>
                )}
              </Button>
              {error && (
                <div className="p-2.5 rounded-lg bg-danger/10 border border-danger/25 text-xs text-danger">
                  {error}
                </div>
              )}
              </form>
            </CardContent>
          </Card>

          {/* Saved Roadmaps History */}
          {savedRoadmaps.length > 0 && (
            <Card className="border-border bg-surface shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5 text-accent" /> Saved Roadmaps ({savedRoadmaps.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {savedRoadmaps.map((entry) => {
                  const isActive = entry.id === activeSavedId;
                  return (
                    <div
                      key={entry.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                        isActive
                          ? "bg-accent/10 border-accent/40"
                          : "bg-surface-elevated border-border hover:border-border-active"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectSaved(entry)}
                        className="text-left min-w-0 flex-1"
                      >
                        <div className="text-xs font-bold text-text-primary truncate">
                          {entry.roadmap.target_role_resolved}
                        </div>
                        <div className="text-[10px] text-text-muted truncate">
                          {entry.roadmap.detected_field} • {entry.roadmap.timeline}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSaved(entry.id)}
                        aria-label="Delete saved roadmap"
                        className="p-1.5 rounded-lg text-text-muted hover:text-danger hover:bg-danger/10 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column: Roadmap Display */}
        <Card className="relative overflow-hidden min-h-[460px] border-border bg-surface shadow-sm min-w-0">
          {loading && (
            <div className="absolute inset-0 bg-background/85 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-10 p-6 text-center">
              <Loader2 className="w-10 h-10 text-accent animate-spin" />
              <p className="text-sm font-semibold animate-pulse text-text-primary">
                Tailoring milestones, credentials &amp; practical deliverables...
              </p>
            </div>
          )}

          {!roadmap && !loading ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 sm:p-12 min-h-[460px] space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                <Compass className="w-8 h-8" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <h3 className="font-bold text-text-primary text-lg">Ready for Any Career or Exam</h3>
                <p className="text-text-secondary text-sm leading-relaxed">
                  Enter any role—Software Engineer, Chartered Accountant, Doctor/Nurse, Civil Engineer, Lawyer, Teacher, Sales Lead, or UPSC aspirant—and VayloAI builds an authentic, step-by-step plan.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleUseExample}
                className="gap-1.5 text-xs font-semibold border-border text-text-primary"
              >
                <Wand2 className="w-3.5 h-3.5 text-accent" /> Load Sample Finance / CA Roadmap Inputs
              </Button>
            </div>
          ) : (
            roadmap && (
              <CardContent className="p-5 sm:p-6 space-y-7">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between border-b border-border pb-4 gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="text-[11px] font-bold border-accent/35 text-accent bg-accent/10">
                        {roadmap.detected_field}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-text-secondary bg-surface-elevated border border-border px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3 h-3 text-accent" /> {roadmap.timeline}
                      </span>
                    </div>
                    <h2 className="text-xl font-extrabold text-text-primary break-words">
                      {roadmap.target_role_resolved} → {roadmap.target_org_resolved}
                    </h2>
                    <p className="text-xs text-text-secondary">
                      Calibrated for {roadmap.experience_level_resolved || experienceLevel} • Track &amp; check off your action steps below
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyMarkdown}
                    className="gap-1.5 text-xs font-semibold border-border text-text-primary hover:bg-surface-elevated shrink-0 w-fit"
                  >
                    {copiedMarkdown ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Plan
                      </>
                    )}
                  </Button>
                </div>

                {/* Progress + Weekly Rhythm Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-surface-elevated border border-border space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold gap-2">
                      <span className="text-text-primary">Checklist Progress</span>
                      <div className="flex items-center gap-2">
                        {completedSteps.length > 0 && (
                          <button
                            type="button"
                            onClick={handleResetProgress}
                            className="text-[11px] text-text-muted hover:text-text-primary underline"
                          >
                            Reset
                          </button>
                        )}
                        <span className="text-accent font-mono">
                          {completedSteps.length}/{totalActionSteps} ({progressPct}%)
                        </span>
                      </div>
                    </div>
                    <Progress value={progressPct} className="h-2" />
                  </div>

                  <div className="p-3.5 rounded-xl bg-accent/5 border border-accent/20 flex items-start gap-2.5">
                    <CalendarClock className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                    <div className="text-xs text-text-secondary leading-relaxed">
                      <span className="font-bold text-text-primary block">Weekly Study Rhythm</span>
                      {roadmap.weekly_rhythm}
                    </div>
                  </div>
                </div>

                {/* Phases Timeline */}
                <div className="space-y-5">
                  <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-accent" /> Learning Milestones
                  </h3>
                  <div className="relative border-l-2 border-border pl-6 ml-3 space-y-6">
                    {(roadmap.learning_roadmap || []).map((phase, idx) => (
                      <div key={idx} className="relative">
                        {/* Centered Timeline Dot */}
                        <div className="absolute -left-[33px] top-1.5 w-4 h-4 rounded-full bg-accent border-4 border-surface shadow-sm" />

                        <div className="space-y-3 bg-surface-elevated border border-border p-4 rounded-xl">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                            <h4 className="font-bold text-text-primary text-sm">{phase.title}</h4>
                            <span className="text-xs font-semibold text-accent bg-accent/10 px-2.5 py-0.5 rounded-lg border border-accent/20 w-fit shrink-0">
                              {phase.duration}
                            </span>
                          </div>

                          <div className="text-xs text-text-secondary space-y-1.5">
                            <p className="font-semibold text-text-primary">Competencies &amp; Standards:</p>
                            <div className="flex flex-wrap gap-1.5">
                              {(phase.skills_to_learn || []).map((s, skillIdx) => (
                                <span
                                  key={`${s}-${skillIdx}`}
                                  className="bg-surface px-2.5 py-1 rounded-md border border-border text-text-primary font-medium"
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="text-xs text-text-secondary space-y-1.5">
                            <p className="font-semibold text-text-primary">Action Steps (Click to mark done):</p>
                            <div className="space-y-1.5">
                              {(phase.action_steps || []).map((step, sIdx) => {
                                const stepKey = `${idx}:${sIdx}`;
                                const done = completedSteps.includes(stepKey);
                                return (
                                  <button
                                    key={stepKey}
                                    type="button"
                                    onClick={() => toggleStepCompletion(stepKey)}
                                    className={`w-full text-left flex items-start gap-2 p-2 rounded-lg border transition-all ${
                                      done
                                        ? "bg-emerald-500/10 border-emerald-500/30 text-text-muted line-through"
                                        : "bg-surface border-border/70 text-text-secondary hover:border-accent/40 hover:text-text-primary"
                                    }`}
                                  >
                                    {done ? (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
                                    )}
                                    <span className="leading-relaxed">{step}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Domain-Adaptive Deliverables / Projects */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h3 className="text-base font-bold text-text-primary flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-accent" /> {roadmap.deliverables_heading || "Practical Case Studies & Deliverables"}
                    </h3>
                    <span className="text-[11px] text-text-muted font-medium">
                      {roadmap.tools_label || "Tools, Standards & Frameworks"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(roadmap.projects || []).map((proj, idx) => (
                      <div
                        key={idx}
                        className="bg-surface-elevated border border-border p-4 rounded-xl space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-bold text-text-primary text-sm leading-snug">{proj.title}</h4>
                            <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-full shrink-0">
                              {proj.difficulty}
                            </span>
                          </div>
                          <p className="text-xs text-text-secondary leading-relaxed">{proj.description}</p>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {(proj.tech_stack || []).map((t, tIdx) => (
                            <span
                              key={`${t}-${tIdx}`}
                              className="text-[10px] font-medium text-text-primary bg-surface px-2 py-0.5 rounded border border-border"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Certifications & Courses */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {roadmap.certifications && roadmap.certifications.length > 0 && (
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <Award className="w-4 h-4" /> Recognized Licenses &amp; Certifications
                      </h4>
                      <ul className="list-disc list-inside text-xs text-text-secondary space-y-1">
                        {roadmap.certifications.map((cert, i) => (
                          <li key={i}>{cert}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {roadmap.courses && roadmap.courses.length > 0 && (
                    <div className="bg-accent/5 border border-accent/20 rounded-xl p-4 space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-accent flex items-center gap-1.5">
                        <GraduationCap className="w-4 h-4" /> Recommended Courses &amp; Syllabus
                      </h4>
                      <ul className="list-disc list-inside text-xs text-text-secondary space-y-1">
                        {roadmap.courses.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            )
          )}
        </Card>
      </div>
    </div>
  );
}
