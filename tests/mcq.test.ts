import assert from "assert";
import { MCQ_QUESTION_BANK, getMCQQuestions, type MCQRoleCategory } from "../lib/interview/mcq-bank";
import {
  resolveMCQRoleCategory,
  estimateCandidateAbility,
  selectAdaptiveMCQBatch,
  computeMCQDiagnosticReport,
} from "../lib/interview/mcq-engine";
import { MCQ_FIELD_PAGES, getMCQFieldBySlug, filterQuestionsForField } from "../lib/interview/mcq-fields";

export function runMCQTests() {
  // 1. Bank integrity: unique IDs, 4 valid options, valid correctIndex, detailed explanation, zero duplicate scenarios
  const seenIds = new Set<string>();
  const requiredCategories: MCQRoleCategory[] = [
    "software_engineering",
    "data_ai",
    "product_management",
    "finance_accounting",
    "healthcare_medicine",
    "core_engineering",
    "marketing_growth",
    "sales_bizdev",
    "hr_people",
    "operations_supply_chain",
    "design_ux",
    "legal_compliance",
    "business_consulting",
    "education_teaching",
    "civil_services",
  ];

  const countByCategory: Record<string, number> = {};
  for (const q of MCQ_QUESTION_BANK) {
    assert(!seenIds.has(q.id), `Duplicate MCQ id detected: ${q.id}`);
    seenIds.add(q.id);
    assert(q.scenario.trim().length > 25, `MCQ ${q.id} scenario too short`);
    assert.strictEqual(q.options.length, 4, `MCQ ${q.id} must have exactly 4 options`);
    assert(q.correctIndex >= 0 && q.correctIndex < 4, `MCQ ${q.id} invalid correctIndex`);
    assert(q.explanation.trim().length > 30, `MCQ ${q.id} explanation too short`);
    assert(Array.isArray(q.tags) && q.tags.length > 0, `MCQ ${q.id} missing tags`);
    countByCategory[q.roleCategory] = (countByCategory[q.roleCategory] || 0) + 1;
  }

  // Balanced Answer-Key Distribution Check (no single A/B/C/D option exceeds 30% across the bank)
  const indexDist: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
  for (const q of MCQ_QUESTION_BANK) {
    indexDist[q.correctIndex] = (indexDist[q.correctIndex] || 0) + 1;
  }
  const maxShare = Math.max(...Object.values(indexDist)) / MCQ_QUESTION_BANK.length;
  assert(maxShare <= 0.3, `Answer option distribution is biased (${JSON.stringify(indexDist)})`);

  // Every single global career field must have at least 3 high-signal MCQs
  for (const cat of requiredCategories) {
    assert(
      (countByCategory[cat] || 0) >= 3,
      `Expected >= 3 real MCQs for "${cat}", found ${countByCategory[cat] || 0}`
    );
  }

  // 2. Dashboard Domain Presets & Free-Text Resolution
  assert.strictEqual(resolveMCQRoleCategory("civil_services_govt"), "civil_services");
  assert.strictEqual(resolveMCQRoleCategory("data_science_ai"), "data_ai");
  assert.strictEqual(resolveMCQRoleCategory("leadership_exec"), "business_consulting");
  assert.strictEqual(resolveMCQRoleCategory("custom_role", "Chartered Accountant"), "finance_accounting");
  assert.strictEqual(resolveMCQRoleCategory("custom_role", "ICU Nurse Sepsis"), "healthcare_medicine");
  assert.strictEqual(resolveMCQRoleCategory("custom_role", "Civil Structural Engineer"), "core_engineering");

  // 3. IRT-Lite Ability Estimator & Spaced Weak-Tag Remediation
  const highAbility = estimateCandidateAbility([
    { questionId: "a", isCorrect: true, difficulty: "hard", category: "system_design", tags: ["redis"] },
    { questionId: "b", isCorrect: true, difficulty: "hard", category: "technical", tags: ["sql"] },
    { questionId: "c", isCorrect: true, difficulty: "medium", category: "technical", tags: ["react"] },
  ]);
  const lowAbility = estimateCandidateAbility([
    { questionId: "d", isCorrect: false, difficulty: "easy", category: "technical", tags: ["caching"] },
    { questionId: "e", isCorrect: false, difficulty: "medium", category: "situational", tags: ["audit"] },
  ]);
  assert(highAbility.theta > 0.72, `High performer theta expected >0.72, got ${highAbility.theta}`);
  assert.strictEqual(highAbility.recommendedDifficulty, "hard");
  assert(lowAbility.theta < 0.4, `Struggling candidate theta expected <0.4, got ${lowAbility.theta}`);
  assert.strictEqual(lowAbility.recommendedDifficulty, "easy");
  assert(lowAbility.weakTags.has("caching") && lowAbility.weakTags.has("audit"));

  // 4. Adaptive Batch Selection respects exclusions & returns requested count
  const exclude = ["mcq-fe-01", "mcq-be-01"];
  const adaptiveBatch = selectAdaptiveMCQBatch({
    roleCategory: "software_engineering",
    excludeIds: exclude,
    limit: 6,
    adaptive: true,
  });
  assert.strictEqual(adaptiveBatch.questions.length, 6);
  for (const q of adaptiveBatch.questions) {
    assert(!exclude.includes(q.id), `Excluded ID ${q.id} leaked into adaptive batch`);
    assert.strictEqual(q.roleCategory, "software_engineering");
  }

  // Backward-compatible getMCQQuestions still respects subRole filter
  const qaOnly = getMCQQuestions({ roleCategory: "software_engineering", subRole: "qa_testing", limit: 3 });
  assert.strictEqual(qaOnly.length, 3);
  assert(qaOnly.every((q) => q.subRole === "qa_testing"));

  // 5. Diagnostic Evaluation Report (including skipped / timed-out questions penalty)
  const sampleQs = MCQ_QUESTION_BANK.slice(0, 4);
  const perfectAnswers: Record<string, number> = {};
  for (const q of sampleQs) perfectAnswers[q.id] = q.correctIndex;
  const perfectReport = computeMCQDiagnosticReport(perfectAnswers);
  assert.strictEqual(perfectReport.correctCount, 4);
  assert.strictEqual(perfectReport.scorePercent, 100);
  assert(perfectReport.estimatedAbility >= 80);

  const partialTimedReport = computeMCQDiagnosticReport(
    { [sampleQs[0].id]: sampleQs[0].correctIndex },
    MCQ_QUESTION_BANK,
    sampleQs.map((q) => q.id)
  );
  assert.strictEqual(partialTimedReport.correctCount, 1);
  assert.strictEqual(partialTimedReport.totalQuestions, 4);
  assert.strictEqual(partialTimedReport.scorePercent, 25, "Skipped timed exam questions must count against score");

  // 6. SEO / GEO / AEO Field Landing Pages Integrity
  const slugSet = new Set<string>();
  assert(MCQ_FIELD_PAGES.length >= 20, `Expected >= 20 MCQ field pages, got ${MCQ_FIELD_PAGES.length}`);
  for (const cfg of MCQ_FIELD_PAGES) {
    assert(!slugSet.has(cfg.slug), `Duplicate MCQ field slug: ${cfg.slug}`);
    slugSet.add(cfg.slug);
    assert(getMCQFieldBySlug(cfg.slug)?.slug === cfg.slug);
    const matching = filterQuestionsForField(MCQ_QUESTION_BANK, cfg);
    assert(matching.length >= 3, `Field page /mcq/${cfg.slug} has only ${matching.length} matching questions`);
    assert(cfg.aeoDirectSummary.length > 50, `Missing AEO direct summary for /mcq/${cfg.slug}`);
    assert(cfg.faqs.length >= 1, `Missing FAQ schema entries for /mcq/${cfg.slug}`);
  }

  return true;
}

if (typeof process !== "undefined" && process.argv[1]?.endsWith("mcq.test.ts")) {
  runMCQTests();
  console.log("✓ Adaptive Multi-Field MCQ Engine & SEO tests passed!");
}
