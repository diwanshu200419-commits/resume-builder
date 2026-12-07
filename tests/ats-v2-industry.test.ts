import assert from "assert";
import { evaluateATSV2, INDUSTRY_PROFILES, detectIndustryProfile, hasTermMatch } from "../lib/ats-v2";

export function runIndustryProfileTests() {
  // Test 1: Assert all industry profile weights sum to 100
  for (const [key, profile] of Object.entries(INDUSTRY_PROFILES)) {
    const sum = Object.values(profile.weights).reduce((a, b) => a + b, 0);
    assert.strictEqual(sum, 100, `Profile '${key}' weights must sum to 100`);
  }

  // Test 2: Auto-detection assertions across Tech & Non-Tech professions
  const techResume = "Senior Software Engineer with experience in React, Node.js, Python, AWS, and Docker.";
  const financeResume = "Senior Financial Analyst specializing in banking, portfolio risk, audit, GST, Tally, and CFA investment models. Saved ₹18L and cut close cycle by 35%.";
  const marketingResume = "Growth Marketing Manager skilled in SEO, SEM, social media campaigns, CAC, ROAS, and conversion funnels.";
  const healthcareResume = "Registered Nurse (RN) providing clinical patient care, triage, ICU monitoring, and HIPAA compliance in hospital settings.";
  const execResume = "Chief Technology Officer (CTO) leading cross-functional teams, corporate strategy, P&L, and roadmaps.";
  const salesResume = "B2B Sales Account Executive managing enterprise pipeline, Salesforce CRM, contract negotiation, and 125% quarterly quota attainment.";
  const hrResume = "HR Business Partner leading talent acquisition, onboarding, employee relations, Darwinbox HRIS, and eNPS initiatives.";
  const opsResume = "Operations & Supply Chain Lead managing logistics, vendor procurement, warehouse inventory, SAP ERP, and 98% SLA compliance.";
  const teacherResume = "High School Mathematics Teacher developing curriculum, pedagogy, classroom engagement, and teaching 180+ students with 94% pass rate.";

  assert.strictEqual(detectIndustryProfile(techResume), "tech");
  assert.strictEqual(detectIndustryProfile(financeResume), "finance");
  assert.strictEqual(detectIndustryProfile(marketingResume), "marketing");
  assert.strictEqual(detectIndustryProfile(healthcareResume), "healthcare");
  assert.strictEqual(detectIndustryProfile(execResume), "executive");
  assert.strictEqual(detectIndustryProfile(salesResume), "sales");
  assert.strictEqual(detectIndustryProfile(hrResume), "hr");
  assert.strictEqual(detectIndustryProfile(opsResume), "operations");
  assert.strictEqual(detectIndustryProfile(teacherResume), "education");

  // Test 2b: Boundary-safe term matching prevents false substring collisions
  assert.strictEqual(hasTermMatch("good intern email education", "go"), false);
  assert.strictEqual(hasTermMatch("good intern email education", "rn"), false);
  assert.strictEqual(hasTermMatch("good intern email education", "ai"), false);
  assert.strictEqual(hasTermMatch("good intern email education", "ca"), false);
  assert.strictEqual(hasTermMatch("experience with c++, ci/cd, p&l, and go.", "go"), true);
  assert.strictEqual(hasTermMatch("experience with c++, ci/cd, p&l, and go.", "c++"), true);

  // Test 3: Tech Profile gives higher Skills & Projects max (35 & 15 pts)
  const techEval = evaluateATSV2(techResume, "Software Engineer React Node.js", 0, "tech");
  assert.strictEqual(techEval.score_breakdown?.skills.max, 35);
  assert.strictEqual(techEval.score_breakdown?.projects.max, 15);
  assert.strictEqual(techEval.industry_profile, "tech");

  // Test 4: Finance Profile gives higher Impact max (25 pts) and sub-scores never exceed 100
  const finEval = evaluateATSV2(
    `Priya Sharma\npriya@example.com | 2021 - 2026\n${financeResume}\nSKILLS\nTally, SAP, IFRS, GST, Audit, Financial Modeling, Excel\nEXPERIENCE\n• Audited statutory accounts across 12 entities and reconciled ₹2.4Cr variance.\n• Streamlined monthly close cycle by 35%, saving ₹18L annually.\n• Forecasted quarterly P&L and cash flow for executive leadership.\nEDUCATION\nB.Com, Chartered Accountant (CA) 2020`,
    "",
    0,
    "finance"
  );
  assert.strictEqual(finEval.score_breakdown?.impact.max, 25);
  assert.strictEqual(finEval.industry_profile, "finance");
  assert(finEval.ats_score >= 65 && finEval.ats_score <= 100, `Strong Finance resume without JD scored fairly (${finEval.ats_score})`);
  assert((finEval.metric_density_score ?? 0) <= 100 && (finEval.metric_density_score ?? 0) > 0, `Finance metric density bounded 1..100 (${finEval.metric_density_score})`);
  assert((finEval.seniority_match_score ?? 0) <= 100, `Finance seniority match bounded <=100 (${finEval.seniority_match_score})`);

  // Test 5: Healthcare Profile gives higher Education/Certs max (20 pts)
  const healthEval = evaluateATSV2(healthcareResume, "Clinical Nurse Patient Care RN", 0, "healthcare");
  assert.strictEqual(healthEval.score_breakdown?.education.max, 20);
  assert.strictEqual(healthEval.industry_profile, "healthcare");
  assert((healthEval.seniority_match_score ?? 0) <= 100, "Healthcare seniority match <= 100");

  // Test 6: Strong Sales & HR resumes without JD score well too
  const salesNoJd = evaluateATSV2(
    `Rahul Verma\nrahul@example.com | 2020 - 2026\nEXPERIENCE\nSales Manager\n• Closed $450k in B2B SaaS ARR and achieved 128% quota attainment across 4 quarters.\n• Negotiated 35+ enterprise contracts in Salesforce CRM and expanded client retention by 22%.\nSKILLS\nB2B Sales, Salesforce, Pipeline Management, Contract Negotiation, HubSpot\nEDUCATION\nMBA Marketing & Sales 2020`,
    "",
    0,
    undefined,
    "Sales Manager"
  );
  assert(salesNoJd.ats_score >= 65 && salesNoJd.ats_score <= 100, `Strong Sales resume scored fairly (${salesNoJd.ats_score})`);

  // Test 7: Determinism Assertion
  const eval1 = evaluateATSV2(techResume, "React Developer", 0, "tech");
  const eval2 = evaluateATSV2(techResume, "React Developer", 0, "tech");
  assert.strictEqual(eval1.ats_score, eval2.ats_score);

  return true;
}

if (typeof process !== "undefined" && process.argv[1]?.endsWith("ats-v2-industry.test.ts")) {
  runIndustryProfileTests();
  console.log("✓ ATS V2 Industry Profiles tests passed!");
}
