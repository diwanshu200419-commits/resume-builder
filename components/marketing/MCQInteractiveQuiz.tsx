"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  RotateCcw,
  ArrowRight,
  Filter,
  BookOpen,
  Award,
  Flame,
  Target,
  Code2,
  Database,
  Cpu,
  Terminal,
  Layers,
  FileCheck2,
  Search,
  Clock,
  Brain,
  Stethoscope,
  Landmark,
  Briefcase,
  Scale,
  GraduationCap,
  TrendingUp,
  Users,
  Settings,
  Palette,
  Bug,
  Compass,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import type { MCQQuestion } from "@/lib/interview/mcq-bank";
import {
  computeMCQDiagnosticReport,
  estimateCandidateAbility,
  selectAdaptiveMCQBatch,
  type MCQHistoryItem,
} from "@/lib/interview/mcq-engine";

interface MCQInteractiveQuizProps {
  questions: MCQQuestion[];
  initialCategory?: string;
  hideCategoryBar?: boolean;
  fieldLabel?: string;
}

type QuizMode = "browse" | "adaptive" | "timed";

const CATEGORY_OPTIONS = [
  { id: "all", label: "All Fields", icon: Layers },
  { id: "frontend", label: "Frontend & React", icon: Code2 },
  { id: "backend", label: "Backend & SQL", icon: Database },
  { id: "system_design", label: "System Design", icon: Cpu },
  { id: "devops", label: "DevOps & Cloud", icon: Terminal },
  { id: "qa_testing", label: "QA & Testing", icon: Bug },
  { id: "core_cs", label: "Core CS", icon: BookOpen },
  { id: "data_ai", label: "Data & AI", icon: Sparkles },
  { id: "product_management", label: "Product Mgmt", icon: Compass },
  { id: "finance_accounting", label: "Finance & CA", icon: Landmark },
  { id: "healthcare_medicine", label: "Healthcare", icon: Stethoscope },
  { id: "core_engineering", label: "Core Engg (Civil/Mech/Elec)", icon: Settings },
  { id: "marketing_growth", label: "Marketing & SEO/GEO", icon: TrendingUp },
  { id: "sales_bizdev", label: "B2B Sales", icon: Briefcase },
  { id: "hr_people", label: "HR & People", icon: Users },
  { id: "operations_supply_chain", label: "Operations & Supply Chain", icon: Target },
  { id: "design_ux", label: "UI/UX Design", icon: Palette },
  { id: "legal_compliance", label: "Legal & Compliance", icon: Scale },
  { id: "business_consulting", label: "Consulting", icon: Award },
  { id: "education_teaching", label: "Education", icon: GraduationCap },
  { id: "civil_services", label: "Civil Services / UPSC", icon: Landmark },
];

const ROLE_FILTER_CATEGORY_MAP: Record<string, string> = {
  software_engineering: "software_engineering",
  data_ai: "data_ai",
  product_management: "product_management",
  finance_accounting: "finance_accounting",
  healthcare_medicine: "healthcare_medicine",
  core_engineering: "core_engineering",
  marketing_growth: "marketing_growth",
  sales_bizdev: "sales_bizdev",
  hr_people: "hr_people",
  operations_supply_chain: "operations_supply_chain",
  design_ux: "design_ux",
  legal_compliance: "legal_compliance",
  business_consulting: "business_consulting",
  education_teaching: "education_teaching",
  civil_services: "civil_services",
};

function matchesCategoryFilter(q: MCQQuestion, cat: string): boolean {
  if (cat === "all") return true;
  if (cat === "frontend") return q.subRole === "frontend";
  if (cat === "backend") return q.subRole === "backend";
  if (cat === "system_design") return q.subRole === "system_design" || q.category === "system_design";
  if (cat === "devops") return q.subRole === "devops";
  if (cat === "qa_testing") return q.subRole === "qa_testing";
  if (cat === "core_cs") return q.subRole === "core_cs";
  if (ROLE_FILTER_CATEGORY_MAP[cat]) return q.roleCategory === ROLE_FILTER_CATEGORY_MAP[cat];
  return q.subRole === cat || q.roleCategory === cat;
}

export function MCQInteractiveQuiz({
  questions,
  initialCategory = "all",
  hideCategoryBar = false,
  fieldLabel = "Every Field",
}: MCQInteractiveQuizProps) {
  const [mode, setMode] = useState<QuizMode>("browse");
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [wrongOnly, setWrongOnly] = useState<boolean>(false);

  // Browse state
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});

  // Adaptive Drill State
  const [adaptiveHistory, setAdaptiveHistory] = useState<MCQHistoryItem[]>([]);
  const [adaptiveAnswers, setAdaptiveAnswers] = useState<Record<string, number>>({});
  const [adaptiveCurrentQ, setAdaptiveCurrentQ] = useState<MCQQuestion | null>(null);
  const [adaptiveDone, setAdaptiveDone] = useState(false);

  // Timed Mock Exam State (up to 8 questions, 10 min)
  const [examQuestions, setExamQuestions] = useState<MCQQuestion[]>([]);
  const [examIndex, setExamIndex] = useState(0);
  const [examAnswers, setExamAnswers] = useState<Record<string, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(600);

  const difficulties = [
    { id: "all", label: "All Levels" },
    { id: "easy", label: "Easy" },
    { id: "medium", label: "Medium" },
    { id: "hard", label: "Hard" },
  ];

  // Category & search scoped pool
  const scopedQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (!matchesCategoryFilter(q, selectedCategory)) return false;
      if (selectedDifficulty !== "all" && q.difficulty !== selectedDifficulty) return false;
      if (qLower) {
        const hit =
          q.scenario.toLowerCase().includes(qLower) ||
          q.explanation.toLowerCase().includes(qLower) ||
          q.subRole.toLowerCase().includes(qLower) ||
          q.roleCategory.toLowerCase().includes(qLower) ||
          q.tags.some((t) => t.toLowerCase().includes(qLower));
        if (!hit) return false;
      }
      if (wrongOnly && mode === "browse") {
        const ans = userAnswers[q.id];
        if (ans === undefined || ans === q.correctIndex) return false;
      }
      return true;
    });
  }, [questions, selectedCategory, selectedDifficulty, searchQuery, wrongOnly, mode, userAnswers]);

  // Stats for Browse Mode
  const stats = useMemo(() => {
    const answeredIds = Object.keys(userAnswers);
    const totalAnswered = answeredIds.length;
    let totalCorrect = 0;

    answeredIds.forEach((id) => {
      const q = questions.find((item) => item.id === id);
      if (q && userAnswers[id] === q.correctIndex) {
        totalCorrect++;
      }
    });

    const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
    const ability = estimateCandidateAbility(
      answeredIds.map((id) => {
        const q = questions.find((item) => item.id === id);
        return {
          questionId: id,
          isCorrect: Boolean(q && userAnswers[id] === q.correctIndex),
          difficulty: q?.difficulty,
          category: q?.category,
          tags: q?.tags,
        };
      })
    );

    return {
      totalAnswered,
      totalCorrect,
      accuracy,
      abilityScore: Math.round(ability.theta * 100),
      recommendedDiff: ability.recommendedDifficulty,
    };
  }, [userAnswers, questions]);

  // Timed Exam countdown
  useEffect(() => {
    if (mode !== "timed" || examSubmitted || examQuestions.length === 0) return;
    if (examSecondsLeft <= 0) {
      setExamSubmitted(true);
      return;
    }
    const id = setInterval(() => {
      setExamSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [mode, examSubmitted, examQuestions.length, examSecondsLeft]);

  const startAdaptiveSession = () => {
    const basePool = questions.filter((q) => matchesCategoryFilter(q, selectedCategory));
    const pool = basePool.length > 0 ? basePool : questions;
    const batch = selectAdaptiveMCQBatch({
      questions: pool,
      difficulty: "all",
      history: [],
      excludeIds: [],
      limit: 1,
      adaptive: true,
    });
    setAdaptiveHistory([]);
    setAdaptiveAnswers({});
    setAdaptiveDone(false);
    setAdaptiveCurrentQ(batch.questions[0] || pool[0] || null);
    setMode("adaptive");
  };

  const pickNextAdaptiveQuestion = (nextHistory: MCQHistoryItem[]) => {
    const maxQuestions = Math.min(8, Math.max(3, questions.filter((q) => matchesCategoryFilter(q, selectedCategory)).length));
    if (nextHistory.length >= maxQuestions) {
      setAdaptiveDone(true);
      return;
    }
    const basePool = questions.filter((q) => matchesCategoryFilter(q, selectedCategory));
    const pool = basePool.length > 0 ? basePool : questions;
    const excludeIds = nextHistory.map((h) => h.questionId);
    const batch = selectAdaptiveMCQBatch({
      questions: pool,
      difficulty: "all",
      history: nextHistory,
      excludeIds,
      limit: 1,
      adaptive: true,
    });
    if (!batch.questions[0] || excludeIds.includes(batch.questions[0].id)) {
      setAdaptiveDone(true);
      return;
    }
    setAdaptiveCurrentQ(batch.questions[0]);
  };

  const handleAdaptiveAnswer = (q: MCQQuestion, optionIdx: number) => {
    if (adaptiveAnswers[q.id] !== undefined) return;
    setAdaptiveAnswers((prev) => ({ ...prev, [q.id]: optionIdx }));
    const isCorrect = optionIdx === q.correctIndex;
    const item: MCQHistoryItem = {
      questionId: q.id,
      isCorrect,
      difficulty: q.difficulty,
      category: q.category,
      tags: q.tags,
    };
    setAdaptiveHistory((prev) => [...prev, item]);
  };

  const startTimedExam = () => {
    const basePool = questions.filter((q) => matchesCategoryFilter(q, selectedCategory));
    const pool = basePool.length > 0 ? basePool : questions;
    const diffFiltered =
      selectedDifficulty === "all" ? pool : pool.filter((q) => q.difficulty === selectedDifficulty);
    const examDifficulty = diffFiltered.length >= 3 ? selectedDifficulty : "all";
    const limit = Math.min(8, pool.length);
    const batch = selectAdaptiveMCQBatch({
      questions: pool,
      difficulty: examDifficulty,
      limit,
      adaptive: true,
    });
    setExamQuestions(batch.questions);
    setExamIndex(0);
    setExamAnswers({});
    setExamSubmitted(false);
    setExamSecondsLeft(Math.max(180, limit * 75));
    setMode("timed");
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (userAnswers[questionId] !== undefined) return;
    setUserAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleReset = () => {
    setUserAnswers({});
    setWrongOnly(false);
  };

  const adaptiveReport = useMemo(
    () =>
      adaptiveDone
        ? computeMCQDiagnosticReport(
            adaptiveAnswers,
            questions,
            adaptiveHistory.map((h) => h.questionId)
          )
        : null,
    [adaptiveDone, adaptiveAnswers, adaptiveHistory, questions]
  );

  const examReport = useMemo(
    () =>
      examSubmitted
        ? computeMCQDiagnosticReport(
            examAnswers,
            questions,
            examQuestions.map((q) => q.id)
          )
        : null,
    [examSubmitted, examAnswers, examQuestions, questions]
  );

  const adaptiveProgress = useMemo(() => {
    const maxQuestions = Math.min(8, Math.max(3, questions.filter((q) => matchesCategoryFilter(q, selectedCategory)).length));
    const est = estimateCandidateAbility(adaptiveHistory);
    return {
      count: adaptiveHistory.length,
      maxQuestions,
      abilityPct: Math.round(est.theta * 100),
      nextDiff: est.recommendedDifficulty,
    };
  }, [adaptiveHistory, questions, selectedCategory]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="space-y-7">
      {/* Mode Switcher & Live Performance Bar */}
      <div className="p-5 sm:p-6 rounded-2xl bg-surface border border-border shadow-md space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMode("browse")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                mode === "browse"
                  ? "bg-accent text-white border-accent shadow-sm"
                  : "bg-surface-elevated border-border text-text-secondary hover:text-text-primary"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Browse &amp; Practice ({scopedQuestions.length})
            </button>
            <button
              type="button"
              onClick={startAdaptiveSession}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                mode === "adaptive"
                  ? "bg-accent text-white border-accent shadow-sm"
                  : "bg-surface-elevated border-border text-text-secondary hover:text-text-primary"
              }`}
            >
              <Brain className="w-3.5 h-3.5" /> Smart Adaptive Algorithm
            </button>
            <button
              type="button"
              onClick={startTimedExam}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 ${
                mode === "timed"
                  ? "bg-accent text-white border-accent shadow-sm"
                  : "bg-surface-elevated border-border text-text-secondary hover:text-text-primary"
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Timed Mock Test
            </button>
          </div>

          <Link href="/free-ats-resume-checker">
            <Button size="sm" className="gap-1.5 text-xs bg-accent hover:bg-accent-hover text-white shadow-sm font-semibold">
              <FileCheck2 className="w-3.5 h-3.5" /> Check Resume ATS Fit
            </Button>
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5 sm:gap-6">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-accent" />
              <div>
                <p className="text-[11px] text-text-muted">Answered</p>
                <p className="text-base font-bold text-text-primary">
                  {stats.totalAnswered} <span className="text-xs text-text-muted">/ {questions.length}</span>
                </p>
              </div>
            </div>

            <div className="h-7 w-px bg-border hidden sm:block" />

            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-[11px] text-text-muted">Accuracy</p>
                <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {stats.accuracy}%
                </p>
              </div>
            </div>

            <div className="h-7 w-px bg-border hidden sm:block" />

            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <div>
                <p className="text-[11px] text-text-muted">Adaptive Ability</p>
                <p className="text-base font-bold text-amber-600 dark:text-amber-400">
                  {stats.abilityScore}/100 <span className="text-[10px] font-medium text-text-muted">({stats.recommendedDiff})</span>
                </p>
              </div>
            </div>
          </div>

          {mode === "browse" && stats.totalAnswered > 0 && (
            <div className="flex items-center gap-2">
              <Button
                variant={wrongOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setWrongOnly((w) => !w)}
                className="text-xs h-8"
              >
                {wrongOnly ? "Showing Missed Only" : "Review Missed"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="gap-1.5 text-xs h-8 text-text-secondary hover:text-text-primary"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Field / Category Filter + Search */}
      <div className="space-y-3">
        {!hideCategoryBar && (
          <div className="flex sm:flex-wrap items-center gap-1.5 overflow-x-auto pb-1.5 sm:pb-0 scrollbar-none">
            {CATEGORY_OPTIONS.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    if (mode !== "browse") setMode("browse");
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shrink-0 ${
                    isSelected
                      ? "bg-accent text-white border-accent shadow-sm"
                      : "bg-surface text-text-secondary border-border hover:border-border-active hover:text-text-primary"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}

        {mode === "browse" && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-text-muted flex items-center gap-1 mr-1">
                <Filter className="w-3 h-3" /> Level:
              </span>
              {difficulties.map((diff) => {
                const isSelected = selectedDifficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    onClick={() => setSelectedDifficulty(diff.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      isSelected
                        ? "bg-surface-elevated text-accent font-bold border border-accent/40"
                        : "text-text-muted hover:text-text-primary"
                    }`}
                  >
                    {diff.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${fieldLabel} questions, tags...`}
                className="pl-8 bg-surface border-border text-base sm:text-xs h-9"
              />
            </div>
          </div>
        )}
      </div>

      {/* MODE A: SMART ADAPTIVE ALGORITHM */}
      {mode === "adaptive" && (
        <div className="space-y-5">
          {adaptiveDone && adaptiveReport ? (
            <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-border shadow-md space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-accent/15 border border-accent/30 flex items-center justify-center text-accent">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-extrabold text-text-primary">Adaptive Assessment Result</h3>
                      <Badge className="bg-accent/15 text-accent border-accent/30 text-[11px] font-bold">
                        {adaptiveReport.proficiencyBand}
                      </Badge>
                    </div>
                    <p className="text-xs text-text-secondary">
                      Ability Index: {adaptiveReport.estimatedAbility}/100 • Raw Accuracy: {adaptiveReport.scorePercent}% ({adaptiveReport.correctCount}/{adaptiveReport.totalQuestions})
                    </p>
                  </div>
                </div>
                <Button onClick={startAdaptiveSession} size="sm" className="bg-accent text-white font-bold gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" /> New Adaptive Drill
                </Button>
              </div>

              {adaptiveReport.weakAreas.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1 text-xs">
                  <p className="font-bold text-amber-700 dark:text-amber-400">Targeted Review Topics</p>
                  {adaptiveReport.weakAreas.map((w, i) => (
                    <p key={i} className="text-text-secondary">• {w}</p>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                {adaptiveReport.results.map((r, i) => (
                  <div key={r.id} className="p-4 rounded-xl bg-surface-elevated border border-border space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-text-primary">Q{i + 1} · {r.subRole} ({r.difficulty})</span>
                      <span className={r.isCorrect ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-rose-600 dark:text-rose-400 font-bold"}>
                        {r.isCorrect ? "Correct" : `Incorrect (Ans: ${String.fromCharCode(65 + r.correctIndex)})`}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-text-primary">{r.scenario}</p>
                    <p className="text-xs text-text-secondary leading-relaxed">{r.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : adaptiveCurrentQ ? (
            <div className="p-6 sm:p-7 rounded-2xl bg-surface border border-border shadow-md space-y-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-accent flex items-center gap-1.5">
                    <Brain className="w-4 h-4" /> Adaptive Step {adaptiveAnswers[adaptiveCurrentQ.id] !== undefined ? adaptiveProgress.count : adaptiveProgress.count + 1} of {adaptiveProgress.maxQuestions}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] uppercase font-mono">{adaptiveCurrentQ.subRole}</Badge>
                    <Badge className="text-[10px] uppercase bg-surface-elevated text-text-primary border-border">
                      {adaptiveCurrentQ.difficulty}
                    </Badge>
                    <span className="text-[11px] font-mono text-text-muted">Ability: {adaptiveProgress.abilityPct}/100</span>
                  </div>
                </div>
                <Progress value={(adaptiveProgress.count / adaptiveProgress.maxQuestions) * 100} className="h-1.5" />
              </div>

              <h3 className="text-base sm:text-lg font-semibold text-text-primary leading-snug">
                {adaptiveCurrentQ.scenario}
              </h3>

              <div className="space-y-2.5">
                {adaptiveCurrentQ.options.map((opt, optIdx) => {
                  const chosen = adaptiveAnswers[adaptiveCurrentQ.id];
                  const answered = chosen !== undefined;
                  let style = "border-border bg-surface-elevated/50 text-text-secondary hover:border-accent hover:text-text-primary";
                  if (answered) {
                    if (optIdx === adaptiveCurrentQ.correctIndex) {
                      style = "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold";
                    } else if (optIdx === chosen) {
                      style = "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 font-semibold";
                    } else {
                      style = "border-border/50 bg-surface text-text-muted opacity-60";
                    }
                  }
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleAdaptiveAnswer(adaptiveCurrentQ, optIdx)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${style}`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-surface border border-border text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 text-text-muted">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="text-xs sm:text-sm leading-relaxed flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {adaptiveAnswers[adaptiveCurrentQ.id] !== undefined && (
                <div className="p-4 rounded-xl bg-surface-elevated border border-border space-y-3">
                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                    <strong className="text-text-primary">Explanation: </strong>
                    {adaptiveCurrentQ.explanation}
                  </p>
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      onClick={() => pickNextAdaptiveQuestion(adaptiveHistory)}
                      className="bg-accent hover:bg-accent-hover text-white font-bold gap-1.5"
                    >
                      {adaptiveHistory.length >= adaptiveProgress.maxQuestions ? "View Diagnostic Result" : "Next Adaptive Question"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* MODE B: TIMED MOCK EXAM */}
      {mode === "timed" && (
        <div className="space-y-5">
          {examSubmitted && examReport ? (
            <div className="p-6 sm:p-8 rounded-2xl bg-surface border border-border shadow-md space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
                <div>
                  <Badge className="bg-accent/15 text-accent border-accent/30 mb-1.5 text-xs font-bold">
                    {examReport.proficiencyBand}
                  </Badge>
                  <h3 className="text-xl font-extrabold text-text-primary">
                    Mock Exam Score: {examReport.scorePercent}% ({examReport.correctCount}/{examReport.totalQuestions})
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Difficulty-Weighted Score: {examReport.weightedScorePercent}% • Recommended Next Level: {examReport.recommendedNextDifficulty}
                  </p>
                </div>
                <Button onClick={startTimedExam} size="sm" className="bg-accent text-white font-bold gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" /> Retake Mock Exam
                </Button>
              </div>

              <div className="space-y-3">
                {examReport.results.map((r, i) => (
                  <div key={r.id} className="p-4 rounded-xl bg-surface-elevated border border-border space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-text-primary">Q{i + 1} · {r.subRole}</span>
                      <span className={r.isCorrect ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-rose-600 dark:text-rose-400 font-bold"}>
                        {r.isCorrect ? "Correct" : `Missed · Correct: ${String.fromCharCode(65 + r.correctIndex)}`}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-text-primary">{r.scenario}</p>
                    <p className="text-xs text-text-secondary">{r.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : examQuestions[examIndex] ? (
            <div className="p-6 sm:p-7 rounded-2xl bg-surface border border-border shadow-md space-y-5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-text-primary">
                  Exam Question {examIndex + 1} / {examQuestions.length}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated border border-border font-bold text-accent">
                  <Clock className="w-3.5 h-3.5" /> {formatTimer(examSecondsLeft)}
                </span>
              </div>
              <Progress value={((examIndex + 1) / examQuestions.length) * 100} className="h-1.5" />

              <h3 className="text-base sm:text-lg font-semibold text-text-primary leading-snug">
                {examQuestions[examIndex].scenario}
              </h3>

              <div className="space-y-2.5">
                {examQuestions[examIndex].options.map((opt, optIdx) => {
                  const chosen = examAnswers[examQuestions[examIndex].id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setExamAnswers((prev) => ({
                          ...prev,
                          [examQuestions[examIndex].id]: optIdx,
                        }))
                      }
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${
                        chosen
                          ? "border-accent bg-accent/10 text-text-primary font-semibold"
                          : "border-border bg-surface-elevated/40 text-text-secondary hover:border-accent"
                      }`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-surface border border-border text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 text-text-muted">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="text-xs sm:text-sm leading-relaxed flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={examIndex === 0}
                  onClick={() => setExamIndex((i) => Math.max(0, i - 1))}
                  className="text-xs"
                >
                  Previous
                </Button>
                {examIndex < examQuestions.length - 1 ? (
                  <Button size="sm" onClick={() => setExamIndex((i) => i + 1)} className="bg-accent text-white text-xs font-bold gap-1">
                    Next Question <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => setExamSubmitted(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    Submit &amp; Grade Exam
                  </Button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* MODE C: BROWSE & PRACTICE LIST */}
      {mode === "browse" && (
        <div className="space-y-5">
          {scopedQuestions.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-dashed border-border bg-surface/50 space-y-3">
              <HelpCircle className="w-8 h-8 text-text-muted mx-auto" />
              <p className="text-sm font-semibold text-text-primary">No questions found matching your filter criteria.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedCategory(initialCategory);
                  setSelectedDifficulty("all");
                  setSearchQuery("");
                  setWrongOnly(false);
                }}
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            scopedQuestions.map((q, qIndex) => {
              const userAnswer = userAnswers[q.id];
              const isAnswered = userAnswer !== undefined;
              const isCorrect = isAnswered && userAnswer === q.correctIndex;

              return (
                <div
                  key={q.id}
                  id={q.id}
                  className={`p-5 sm:p-7 rounded-2xl border transition-all ${
                    isAnswered
                      ? isCorrect
                        ? "border-emerald-500/40 bg-surface shadow-sm"
                        : "border-rose-500/40 bg-surface shadow-sm"
                      : "border-border bg-surface hover:border-border-active shadow-sm"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="w-6 h-6 rounded-full bg-surface-elevated text-text-secondary text-xs font-bold flex items-center justify-center border border-border">
                        {qIndex + 1}
                      </span>
                      <Badge variant="outline" className="text-[11px] font-mono text-text-muted uppercase">
                        {q.roleCategory.replace(/_/g, " ")} · {q.subRole}
                      </Badge>
                      <Badge
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 ${
                          q.difficulty === "easy"
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
                            : q.difficulty === "medium"
                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/25"
                            : "bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/25"
                        }`}
                      >
                        {q.difficulty}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {q.tags.map((tag) => (
                        <span key={tag} className="text-[10px] font-medium text-text-muted bg-surface-elevated px-2 py-0.5 rounded-md">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold text-text-primary leading-snug mb-5">
                    {q.scenario}
                  </h3>

                  <div className="space-y-2.5">
                    {q.options.map((opt, optIdx) => {
                      let optionStyle =
                        "border-border bg-surface-elevated/40 text-text-secondary hover:border-accent hover:bg-surface-elevated hover:text-text-primary";
                      let icon = null;

                      if (isAnswered) {
                        if (optIdx === q.correctIndex) {
                          optionStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold shadow-sm";
                          icon = <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />;
                        } else if (optIdx === userAnswer) {
                          optionStyle = "border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-200 font-semibold shadow-sm";
                          icon = <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />;
                        } else {
                          optionStyle = "border-border/40 bg-surface/40 text-text-muted opacity-65";
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelectOption(q.id, optIdx)}
                          className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${optionStyle}`}
                        >
                          <span className="w-6 h-6 rounded-lg bg-surface border border-border text-xs font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 text-text-muted">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="text-xs sm:text-sm leading-relaxed flex-1">{opt}</span>
                          {icon}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="mt-5 p-4 rounded-xl bg-surface-elevated/80 border border-border space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                      <div className="flex items-center gap-2">
                        {isCorrect ? (
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> Correct Answer!
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                            <XCircle className="w-4 h-4" /> Incorrect
                          </span>
                        )}
                        <span className="text-xs text-text-muted">•</span>
                        <span className="text-xs font-mono text-text-secondary">
                          Correct: Option {String.fromCharCode(65 + q.correctIndex)}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                        <strong className="text-text-primary">Expert Explanation: </strong>
                        {q.explanation}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Bottom Career Funnel Banner */}
      <div className="mt-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-accent/15 via-surface to-surface border border-accent/30 shadow-lg space-y-5">
        <div className="max-w-2xl space-y-2">
          <Badge className="bg-accent/15 text-accent border-accent/35 font-bold px-2.5 py-1 text-xs">
            NEXT LEVEL PREPARATION
          </Badge>
          <h3 className="text-xl sm:text-2xl font-extrabold text-text-primary">
            Turn Assessment Mastery into 3x More Recruiter Interviews
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            Passing technical &amp; domain MCQs only happens after your resume clears the ATS keyword screening filter. Verify your resume fit in 30 seconds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/free-ats-resume-checker">
            <Button size="lg" className="bg-accent hover:bg-accent-hover text-white font-bold gap-2 shadow-md">
              Scan Resume Against Job Description (Free) <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/interview-preparation">
            <Button variant="outline" size="lg" className="border-border text-text-primary hover:bg-surface-elevated font-semibold gap-2">
              Practice STAR Voice Mock Interview
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
