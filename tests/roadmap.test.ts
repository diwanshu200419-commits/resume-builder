import assert from "assert";
import {
  detectRoadmapField,
  normalizeRoadmapResponse,
  buildRoadmapPromptContext,
  ROADMAP_FIELD_PRESETS,
  type RoadmapFieldId,
} from "../lib/roadmap-engine";
import { canAccessCareerRoadmap, getEffectivePlan } from "../lib/plans";
import type { Profile } from "../types";

function makeProfile(plan: Profile["plan"], overrides: Partial<Profile> = {}): Profile {
  const now = new Date().toISOString();
  return {
    id: "test-user-1",
    email: "user@example.com",
    full_name: "Test User",
    avatar_url: null,
    plan,
    role: "user",
    subscription_status: "active",
    analyses_used: 0,
    analyses_limit: 2,
    current_period_start: null,
    current_period_end: null,
    total_ats_checks: 0,
    total_resume_downloads: 0,
    expires_at: null,
    created_at: now,
    updated_at: now,
    ...overrides,
  };
}

export function runRoadmapTests() {
  // 1. Multi-Domain Auto-Detection Coverage Across Tech, Medical, Finance, Core Engg, Legal, Teaching, Govt, Creative
  const cases: Array<{ role: string; skills: string; expected: RoadmapFieldId }> = [
    { role: "Senior Frontend Engineer", skills: "React, TypeScript, Next.js", expected: "Software/IT" },
    { role: "Data Analyst", skills: "SQL, Power BI, Python", expected: "Data/Analytics" },
    { role: "Product Manager", skills: "PRDs, User Research, Metrics", expected: "Product Management" },
    { role: "Chartered Accountant (CA)", skills: "Tally, GST, Audit, Ind AS", expected: "Finance/Accounting" },
    { role: "Financial Analyst", skills: "DCF Valuation, Excel, CFA", expected: "Finance/Accounting" },
    { role: "Registered Nurse (ICU)", skills: "Patient Triage, BLS, EHR", expected: "Healthcare/Medicine" },
    { role: "Junior Resident Doctor (MBBS)", skills: "Clinical Assessment, Pharmacology", expected: "Healthcare/Medicine" },
    { role: "Structural Civil Engineer", skills: "AutoCAD, ETABS, IS 456", expected: "Core Engineering" },
    { role: "Mechanical Design Engineer", skills: "SolidWorks, GD&T, ANSYS", expected: "Core Engineering" },
    { role: "Performance Marketing Manager", skills: "Meta Ads, GA4, SEO", expected: "Marketing/Growth" },
    { role: "B2B Enterprise Account Executive", skills: "Salesforce, Cold Outreach, MEDDPICC", expected: "Sales/Business Development" },
    { role: "HR Business Partner", skills: "Recruiting, Onboarding, HRIS", expected: "HR/People" },
    { role: "HR Executive", skills: "Recruitment, Payroll", expected: "HR/People" },
    { role: "Marine Engineer", skills: "Boilers, Turbines, Maintenance", expected: "Core Engineering" },
    { role: "Dentist (BDS)", skills: "Endodontics, Patient Care", expected: "Healthcare/Medicine" },
    { role: "Company Secretary (CS)", skills: "Corporate Governance, ROC Filings", expected: "Legal" },
    { role: "Supply Chain Manager", skills: "SAP ERP, Inventory, Six Sigma", expected: "Operations/Supply Chain" },
    { role: "UI/UX Product Designer", skills: "Figma, Design Systems, Usability Testing", expected: "Design/UX" },
    { role: "Corporate Legal Counsel", skills: "Contract Redlining, DPDP, Due Diligence", expected: "Legal" },
    { role: "Management Consultant", skills: "MECE, Market Sizing, Strategy Decks", expected: "Consulting" },
    { role: "PGT Mathematics Teacher", skills: "Pedagogy, Lesson Plans, CTET", expected: "Education/Teaching" },
    { role: "UPSC CSE Aspirant", skills: "General Studies, Polity, Answer Writing", expected: "Government/Public Sector" },
    { role: "Executive Pastry Chef", skills: "Culinary Production, HACCP, Menu Planning", expected: "Media/Creative/Hospitality" },
    { role: "Disaster Recovery Liaison", skills: "Community Coordination, Crisis Briefings", expected: "General/Other" },
  ];

  for (const c of cases) {
    const detected = detectRoadmapField(c.role, c.skills, "auto");
    assert.strictEqual(
      detected,
      c.expected,
      `Expected role "${c.role}" (${c.skills}) to detect "${c.expected}", got "${detected}"`
    );
  }

  // 2. Explicit Field Selection Overrides Auto-Detection
  assert.strictEqual(
    detectRoadmapField("Analyst", "Excel", "Healthcare/Medicine"),
    "Healthcare/Medicine",
    "Explicit non-auto field selection must be respected"
  );

  // 3. Domain-Specific Blueprint Quality & Zero Software Leakage in Non-Tech Fields
  const softwareTermsRx = /\b(docker|kubernetes|microservice|leetcode|typescript generics|react|go microservice)\b/i;

  for (const preset of ROADMAP_FIELD_PRESETS) {
    const out = normalizeRoadmapResponse(null, {
      field: preset.id,
      targetRole: preset.sampleRole,
      targetOrg: "",
      experienceLevel: "Entry Level",
      weeklyHours: "10–15 hrs/week",
    });

    assert.strictEqual(out.detected_field, preset.id);
    assert(out.learning_roadmap.length >= 3, `${preset.id} fallback must have >= 3 phases`);
    assert(out.projects.length >= 2, `${preset.id} fallback must have >= 2 deliverables`);
    assert(out.certifications.length >= 2, `${preset.id} fallback must list certifications`);
    assert(out.courses.length >= 2, `${preset.id} fallback must list courses`);
    assert(out.target_org_resolved.length > 0, `${preset.id} must resolve default org when company is omitted`);
    assert(out.deliverables_heading.length > 0, `${preset.id} must provide deliverables heading`);

    if (preset.id !== "Software/IT" && preset.id !== "Data/Analytics") {
      const serialized = JSON.stringify(out);
      assert(
        !softwareTermsRx.test(serialized),
        `Non-tech field "${preset.id}" leaked software-centric terms: ${serialized.match(softwareTermsRx)?.[0]}`
      );
    }
  }

  // 4. Prompt Context Blocks Software Bias for Non-Tech Fields
  const medPrompt = buildRoadmapPromptContext(
    "Healthcare/Medicine",
    "Registered Nurse",
    "Apollo Hospitals",
    "Entry Level",
    "Job Switch & Interview Prep",
    "10–15 hrs/week"
  );
  assert(
    medPrompt.includes("NOT software development"),
    "Medical prompt context must explicitly suppress software engineering bias"
  );

  // 5. Defensive Normalization Against Malformed / Partial LLM JSON
  const partialRaw = {
    timeline: "",
    learning_roadmap: [
      { title: "Phase 1 Custom", duration: null, skills_to_learn: "not-an-array", action_steps: [] },
      null,
    ],
    projects: [{ title: "Clinical Audit", description: "Ward safety review", tech_stack: null }],
    courses: [],
  };
  const safeNormalized = normalizeRoadmapResponse(partialRaw, {
    field: "Healthcare/Medicine",
    targetRole: "Staff Nurse",
    targetOrg: "AIIMS",
    experienceLevel: "Mid Level",
    weeklyHours: "10–15 hrs/week",
  });
  assert.strictEqual(safeNormalized.learning_roadmap[0].title, "Phase 1 Custom");
  assert(Array.isArray(safeNormalized.learning_roadmap[0].skills_to_learn) && safeNormalized.learning_roadmap[0].skills_to_learn.length > 0);
  assert(Array.isArray(safeNormalized.learning_roadmap[0].action_steps) && safeNormalized.learning_roadmap[0].action_steps.length > 0);
  assert.strictEqual(safeNormalized.projects[0].title, "Clinical Audit");
  assert(Array.isArray(safeNormalized.projects[0].tech_stack) && safeNormalized.projects[0].tech_stack.length > 0);
  assert(safeNormalized.courses.length > 0);

  // 6. Plan Gating Matrix Consistency (Free blocked, Pro / Premium / Career Pack allowed, Expired reverted)
  assert.strictEqual(canAccessCareerRoadmap(null), false, "Unauthenticated user cannot access roadmap");
  assert.strictEqual(canAccessCareerRoadmap(makeProfile("free")), false, "Free tier cannot access roadmap");
  assert.strictEqual(canAccessCareerRoadmap(makeProfile("pro")), true, "Pro tier can access roadmap");
  assert.strictEqual(canAccessCareerRoadmap(makeProfile("premium")), true, "Premium tier can access roadmap");
  assert.strictEqual(canAccessCareerRoadmap(makeProfile("career_pack")), true, "Career Pack can access roadmap");
  const expiredPro = makeProfile("pro", { expires_at: new Date(Date.now() - 86400000).toISOString() });
  assert.strictEqual(getEffectivePlan(expiredPro), "free");
  assert.strictEqual(canAccessCareerRoadmap(expiredPro), false, "Expired Pro loses roadmap access");

  return true;
}

if (typeof process !== "undefined" && process.argv[1]?.endsWith("roadmap.test.ts")) {
  runRoadmapTests();
  console.log("✓ Roadmap Multi-Domain & Plan Gating tests passed!");
}
