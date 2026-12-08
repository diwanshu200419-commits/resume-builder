import { MCQ_QUESTION_BANK, type MCQQuestion, type MCQRoleCategory } from "./mcq-bank";

export interface MCQHistoryItem {
  questionId: string;
  isCorrect: boolean;
  difficulty?: string;
  category?: string;
  tags?: string[];
}

export interface MCQSelectionOptions {
  questions?: MCQQuestion[];
  roleCategory?: string;
  subRole?: string;
  difficulty?: string;
  category?: string;
  searchQuery?: string;
  excludeIds?: string[];
  history?: MCQHistoryItem[];
  limit?: number;
  adaptive?: boolean;
}

export interface MCQDiagnosticReport {
  correctCount: number;
  totalQuestions: number;
  scorePercent: number;
  weightedScorePercent: number;
  estimatedAbility: number;
  proficiencyBand: "Foundational" | "Developing" | "Job-Ready" | "Bar-Raiser Ready";
  recommendedNextDifficulty: "easy" | "medium" | "hard";
  categoryStats: Record<string, { total: number; correct: number }>;
  weakAreas: string[];
  strengthAreas: string[];
  results: Array<{
    id: string;
    roleCategory: MCQRoleCategory;
    subRole: string;
    difficulty: string;
    scenario: string;
    options: string[];
    candidateChoice: number;
    correctIndex: number;
    isCorrect: boolean;
    explanation: string;
    category: string;
    tags: string[];
  }>;
}

const DIFFICULTY_VALUE: Record<string, number> = {
  easy: 0.25,
  medium: 0.55,
  hard: 0.85,
};

const DIFFICULTY_WEIGHT: Record<string, number> = {
  easy: 1.0,
  medium: 1.2,
  hard: 1.45,
};

const DASHBOARD_TO_MCQ_CATEGORY: Record<string, MCQRoleCategory | "all"> = {
  software_engineering: "software_engineering",
  civil_services_govt: "civil_services",
  civil_services: "civil_services",
  product_management: "product_management",
  data_science_ai: "data_ai",
  data_ai: "data_ai",
  leadership_exec: "business_consulting",
  business_consulting: "business_consulting",
  finance_accounting: "finance_accounting",
  healthcare_medicine: "healthcare_medicine",
  core_engineering: "core_engineering",
  marketing_growth: "marketing_growth",
  sales_bizdev: "sales_bizdev",
  hr_people: "hr_people",
  operations_supply_chain: "operations_supply_chain",
  design_ux: "design_ux",
  legal_compliance: "legal_compliance",
  education_teaching: "education_teaching",
  custom_role: "all",
  all: "all",
};

/**
 * Resolves dashboard domain presets or free-text role descriptions into an MCQRoleCategory.
 */
export function resolveMCQRoleCategory(rawDomain?: string, customRoleText: string = ""): MCQRoleCategory | "all" {
  if (rawDomain && rawDomain !== "custom_role" && DASHBOARD_TO_MCQ_CATEGORY[rawDomain]) {
    return DASHBOARD_TO_MCQ_CATEGORY[rawDomain];
  }

  const combined = `${rawDomain || ""} ${customRoleText}`.toLowerCase().trim();
  if (!combined || combined === "custom_role" || combined === "all") return "all";

  if (/\b(doctor|nurse|clinical|pharma|mbbs|md|sepsis|medical|hospital|patient)\b/.test(combined)) return "healthcare_medicine";
  if (/\b(finance|account|chartered|ca\b|audit|tax|ifrs|dcf|valuation|bank|fpa)\b/.test(combined)) return "finance_accounting";
  if (/\b(civil eng|mechanical|electrical|structural|gdt|autocad|loto|hvac|plant|marine|core eng)\b/.test(combined)) return "core_engineering";
  if (/\b(upsc|ias|ips|civil serv|psc|governance|public policy|rbi|administrative)\b/.test(combined)) return "civil_services";
  if (/\b(lawyer|legal|counsel|contract|msa|gdpr|dpdp|privacy|compliance|cs\b)\b/.test(combined)) return "legal_compliance";
  if (/\b(teacher|professor|educator|pedagogy|curriculum|edtech|instructional)\b/.test(combined)) return "education_teaching";
  if (/\b(hr\b|human resource|recruit|talent|people ops|hrbp|attrition|posh)\b/.test(combined)) return "hr_people";
  if (/\b(operations|supply chain|logistics|procurement|six sigma|dmaic|inventory|warehouse)\b/.test(combined)) return "operations_supply_chain";
  if (/\b(marketing|seo|geo|aeo|growth|meta ads|roas|cac|content)\b/.test(combined)) return "marketing_growth";
  if (/\b(sales|account exec|sdr|bdr|meddpicc|nrr|pipeline|revenue)\b/.test(combined)) return "sales_bizdev";
  if (/\b(ux|ui|product designer|figma|accessibility|wcag|usability)\b/.test(combined)) return "design_ux";
  if (/\b(product manager|apm|prd|rice|north star|product)\b/.test(combined)) return "product_management";
  if (/\b(data|analytics|sql|ml|machine learning|ai\b|rag|llm|python)\b/.test(combined)) return "data_ai";
  if (/\b(consult|strategy|mece|mbb|management)\b/.test(combined)) return "business_consulting";
  if (/\b(software|frontend|backend|fullstack|devops|qa|sdet|react|node|system design|engineer|developer)\b/.test(combined)) return "software_engineering";

  return "all";
}

/**
 * Unbiased Fisher-Yates shuffle.
 */
export function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Estimates candidate ability theta in [0.15, 0.95] using IRT-lite difficulty weighting
 * and tracks missed topics/tags for spaced remediation.
 */
export function estimateCandidateAbility(history: MCQHistoryItem[] = []): {
  theta: number;
  weakTags: Set<string>;
  weakCategories: Set<string>;
  recommendedDifficulty: "easy" | "medium" | "hard";
} {
  let theta = 0.5;
  const tagMisses = new Map<string, number>();
  const catStats = new Map<string, { total: number; correct: number }>();

  for (const item of history) {
    const diff = item.difficulty || "medium";
    const diffVal = DIFFICULTY_VALUE[diff] ?? 0.55;

    if (item.isCorrect) {
      // Solving harder items yields larger theta boost
      theta += 0.05 + diffVal * 0.1;
    } else {
      // Missing easier items reduces theta more sharply
      theta -= 0.05 + (1 - diffVal) * 0.12;
      for (const tag of item.tags || []) {
        tagMisses.set(tag, (tagMisses.get(tag) || 0) + 1);
      }
    }

    if (item.category) {
      const prev = catStats.get(item.category) || { total: 0, correct: 0 };
      prev.total += 1;
      if (item.isCorrect) prev.correct += 1;
      catStats.set(item.category, prev);
    }
  }

  theta = Math.max(0.15, Math.min(0.95, Number(theta.toFixed(3))));

  const weakTags = new Set<string>();
  tagMisses.forEach((misses, tag) => {
    if (misses >= 1) weakTags.add(tag);
  });

  const weakCategories = new Set<string>();
  catStats.forEach((stat, cat) => {
    if (stat.total > 0 && stat.correct / stat.total < 0.65) {
      weakCategories.add(cat);
    }
  });

  const recommendedDifficulty: "easy" | "medium" | "hard" =
    theta >= 0.72 ? "hard" : theta >= 0.42 ? "medium" : "easy";

  return { theta, weakTags, weakCategories, recommendedDifficulty };
}

/**
 * Selects a balanced or adaptive batch of MCQs prioritizing:
 * 1. Matching domain/sub-role/search criteria
 * 2. Unseen questions (avoiding excludeIds)
 * 3. IRT-lite ability matching (close to candidate theta)
 * 4. Weak-tag remediation and sub-role diversity spread
 */
export function selectAdaptiveMCQBatch(options: MCQSelectionOptions): {
  questions: MCQQuestion[];
  abilityEstimate: number;
  recommendedDifficulty: "easy" | "medium" | "hard";
} {
  const {
    questions = MCQ_QUESTION_BANK,
    roleCategory = "all",
    subRole = "all",
    difficulty = "all",
    category = "all",
    searchQuery = "",
    excludeIds = [],
    history = [],
    limit = 10,
    adaptive = true,
  } = options;

  const resolvedCategory = resolveMCQRoleCategory(roleCategory);
  const { theta, weakTags, weakCategories, recommendedDifficulty } = estimateCandidateAbility(history);

  const excludeSet = new Set(excludeIds);
  const qLower = searchQuery.trim().toLowerCase();

  const matchesSearch = (q: MCQQuestion) => {
    if (!qLower) return true;
    return (
      q.scenario.toLowerCase().includes(qLower) ||
      q.explanation.toLowerCase().includes(qLower) ||
      q.subRole.toLowerCase().includes(qLower) ||
      q.tags.some((t) => t.toLowerCase().includes(qLower))
    );
  };

  let pool = questions.filter(matchesSearch);

  if (resolvedCategory !== "all") {
    const catPool = pool.filter((q) => q.roleCategory === resolvedCategory);
    if (catPool.length > 0) pool = catPool;
  }

  if (subRole && subRole !== "all") {
    const subPool = pool.filter(
      (q) => q.subRole === subRole || (subRole === "system_design" && q.category === "system_design")
    );
    if (subPool.length > 0) pool = subPool;
  }

  if (category && category !== "all") {
    const typePool = pool.filter((q) => q.category === category);
    if (typePool.length > 0) pool = typePool;
  }

  // Filter difficulty when explicitly pinned (not "all")
  if (difficulty && difficulty !== "all") {
    const diffPool = pool.filter((q) => q.difficulty === difficulty);
    if (diffPool.length > 0) pool = diffPool;
  }

  const unseen = pool.filter((q) => !excludeSet.has(q.id));
  const candidates = unseen.length >= Math.min(limit, pool.length) ? unseen : pool;

  if (!adaptive) {
    return {
      questions: fisherYatesShuffle(candidates).slice(0, limit),
      abilityEstimate: Math.round(theta * 100),
      recommendedDifficulty,
    };
  }

  // Score candidates with IRT proximity + weak-area remediation + light jitter
  const scored = fisherYatesShuffle(candidates).map((q) => {
    const qDiff = DIFFICULTY_VALUE[q.difficulty] ?? 0.55;
    const abilityMatch = 1 - Math.abs(theta - qDiff); // 0..1
    const weakTagHits = q.tags.filter((t) => weakTags.has(t)).length;
    const weakCatBonus = weakCategories.has(q.category) ? 0.18 : 0;
    const jitter = Math.random() * 0.12;
    const score = abilityMatch * 0.65 + Math.min(0.25, weakTagHits * 0.15) + weakCatBonus + jitter;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Enforce gentle subRole & category diversity across the selected batch
  const selected: MCQQuestion[] = [];
  const usedIds = new Set<string>();
  const subRoleCounts = new Map<string, number>();

  for (const passLimit of [1, 2, 99]) {
    for (const item of scored) {
      if (selected.length >= limit) break;
      if (usedIds.has(item.q.id)) continue;
      const count = subRoleCounts.get(item.q.subRole) || 0;
      if (count < passLimit) {
        selected.push(item.q);
        usedIds.add(item.q.id);
        subRoleCounts.set(item.q.subRole, count + 1);
      }
    }
    if (selected.length >= limit) break;
  }

  return {
    questions: selected,
    abilityEstimate: Math.round(theta * 100),
    recommendedDifficulty,
  };
}

/**
 * Evaluates submitted answers and generates ability-weighted proficiency diagnostics & remediation steps.
 */
export function computeMCQDiagnosticReport(
  submittedAnswers: Record<string, number>,
  bank: MCQQuestion[] = MCQ_QUESTION_BANK,
  expectedQuestionIds?: string[]
): MCQDiagnosticReport {
  const questionMap = new Map(bank.map((q) => [q.id, q]));
  let correctCount = 0;
  let earnedWeight = 0;
  let totalWeight = 0;

  const categoryStats: Record<string, { total: number; correct: number }> = {};
  const historyItems: MCQHistoryItem[] = [];
  const results: MCQDiagnosticReport["results"] = [];

  const targetIds =
    Array.isArray(expectedQuestionIds) && expectedQuestionIds.length > 0
      ? expectedQuestionIds
      : Object.keys(submittedAnswers);

  for (const qId of targetIds) {
    const fullQ = questionMap.get(qId);
    if (!fullQ) continue;

    const rawChoice = submittedAnswers[qId];
    const candidateChoice = typeof rawChoice === "number" ? rawChoice : -1;
    const isCorrect = candidateChoice === fullQ.correctIndex;
    const weight = DIFFICULTY_WEIGHT[fullQ.difficulty] ?? 1.0;

    totalWeight += weight;
    if (isCorrect) {
      correctCount++;
      earnedWeight += weight;
    }

    if (!categoryStats[fullQ.category]) {
      categoryStats[fullQ.category] = { total: 0, correct: 0 };
    }
    categoryStats[fullQ.category].total++;
    if (isCorrect) categoryStats[fullQ.category].correct++;

    historyItems.push({
      questionId: fullQ.id,
      isCorrect,
      difficulty: fullQ.difficulty,
      category: fullQ.category,
      tags: fullQ.tags,
    });

    results.push({
      id: fullQ.id,
      roleCategory: fullQ.roleCategory,
      subRole: fullQ.subRole,
      difficulty: fullQ.difficulty,
      scenario: fullQ.scenario,
      options: fullQ.options,
      candidateChoice,
      correctIndex: fullQ.correctIndex,
      isCorrect,
      explanation: fullQ.explanation,
      category: fullQ.category,
      tags: fullQ.tags,
    });
  }

  const totalQuestions = results.length;
  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const weightedScorePercent = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  const { theta, recommendedDifficulty } = estimateCandidateAbility(historyItems);
  const estimatedAbility = totalQuestions > 0 ? Math.round((weightedScorePercent * 0.7 + theta * 100 * 0.3)) : 50;

  const proficiencyBand: MCQDiagnosticReport["proficiencyBand"] =
    estimatedAbility >= 82
      ? "Bar-Raiser Ready"
      : estimatedAbility >= 65
      ? "Job-Ready"
      : estimatedAbility >= 45
      ? "Developing"
      : "Foundational";

  const weakAreas: string[] = [];
  const strengthAreas: string[] = [];

  for (const [cat, stat] of Object.entries(categoryStats)) {
    const catPct = Math.round((stat.correct / stat.total) * 100);
    const label = cat.toUpperCase().replace(/_/g, " ");
    if (catPct < 70) {
      weakAreas.push(`${label}: ${stat.correct}/${stat.total} correct (${catPct}%). Review missed scenarios & trade-offs.`);
    } else {
      strengthAreas.push(`${label}: ${stat.correct}/${stat.total} correct (${catPct}%) — Strong command.`);
    }
  }

  return {
    correctCount,
    totalQuestions,
    scorePercent,
    weightedScorePercent,
    estimatedAbility,
    proficiencyBand,
    recommendedNextDifficulty: recommendedDifficulty,
    categoryStats,
    weakAreas,
    strengthAreas,
    results,
  };
}
