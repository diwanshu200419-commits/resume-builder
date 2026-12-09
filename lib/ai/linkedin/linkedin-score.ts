// lib/ai/linkedin/linkedin-score.ts
//
// VayloAI — Deterministic LinkedIn Profile Scoring Engine
// 100-Point Rule-Based Explainable Algorithm (Zero LLM Guesswork)
// Reuses evidence-matching taxonomy and deterministic rubric math.

export interface CareerCategory {
  category: string;
  roles: string[];
  defaultKeywords: string[];
}

export const CAREER_TAXONOMY: CareerCategory[] = [
  {
    category: "Technology",
    roles: [
      "Software Engineer",
      "Frontend Developer",
      "Backend Developer",
      "Full Stack Developer",
      "Mobile Developer",
      "DevOps Engineer",
      "Cloud Engineer",
      "SRE",
      "Platform Engineer",
      "QA Engineer",
      "Automation Engineer",
      "Cybersecurity Analyst",
      "Security Engineer",
      "Network Engineer",
      "System Administrator",
      "Solutions Architect",
      "Technical Support Engineer",
    ],
    defaultKeywords: ["Software Architecture", "TypeScript", "React", "Node.js", "Cloud Infrastructure", "APIs", "System Design", "PostgreSQL", "CI/CD", "Docker"],
  },
  {
    category: "Data & AI",
    roles: [
      "Data Analyst",
      "Business Analyst",
      "Data Scientist",
      "Data Engineer",
      "ML Engineer",
      "AI Engineer",
      "Generative AI Engineer",
      "NLP Engineer",
      "Computer Vision Engineer",
      "MLOps Engineer",
      "BI Developer",
      "Analytics Engineer",
      "Research Engineer",
    ],
    defaultKeywords: ["Python", "SQL", "Machine Learning", "Data Pipelines", "PyTorch", "Tableau", "Statistical Modeling", "TensorFlow", "Pandas", "Scikit-Learn"],
  },
  {
    category: "Product & Design",
    roles: [
      "Product Manager",
      "Technical Product Manager",
      "Product Analyst",
      "Project Manager",
      "Program Manager",
      "Scrum Master",
      "UI Designer",
      "UX Designer",
      "UI/UX Designer",
      "Product Designer",
      "Graphic Designer",
    ],
    defaultKeywords: ["Product Strategy", "User Research", "Agile Roadmap", "UI/UX", "Figma", "Cross-functional Leadership", "Wireframing", "A/B Testing", "GTM Strategy"],
  },
  {
    category: "Business & Strategy",
    roles: [
      "Business Development",
      "Operations Manager",
      "Strategy Consultant",
      "Management Consultant",
      "Entrepreneur / Founder",
      "Business Operations",
      "General Manager",
    ],
    defaultKeywords: ["Strategic Planning", "Business Growth", "Operations Management", "Process Optimization", "Stakeholder Management", "P&L Management"],
  },
  {
    category: "Marketing",
    roles: [
      "Digital Marketing Specialist",
      "SEO Specialist",
      "Performance Marketing Lead",
      "Content Marketing Manager",
      "Social Media Manager",
      "Brand Marketer",
      "Growth Marketer",
      "Marketing Analyst",
      "Product Marketing Manager",
    ],
    defaultKeywords: ["Growth Marketing", "SEO Optimization", "Campaign Strategy", "Content Strategy", "Google Analytics", "CAC & LTV", "Lead Generation"],
  },
  {
    category: "Sales & Customer Success",
    roles: [
      "Sales Executive",
      "B2B Sales Representative",
      "SaaS Account Executive",
      "Sales Development Rep (SDR)",
      "Business Development Manager",
      "Account Manager",
      "Customer Success Manager",
    ],
    defaultKeywords: ["B2B Sales", "SaaS Prospecting", "Pipeline Management", "CRM", "Contract Negotiation", "Revenue Growth", "Enterprise Account Management"],
  },
  {
    category: "Finance & Accounting",
    roles: [
      "Financial Analyst",
      "Investment Banking Analyst",
      "Accountant",
      "Auditor",
      "FP&A Manager",
      "Risk Analyst",
      "Credit Analyst",
      "FinTech Specialist",
      "Equity Research Analyst",
    ],
    defaultKeywords: ["Financial Modeling", "FP&A", "Accounting", "Risk Management", "Valuation", "Audit", "Corporate Finance"],
  },
  {
    category: "Human Resources",
    roles: [
      "HR Executive",
      "Recruiter / Talent Acquisition",
      "HR Business Partner",
      "People Operations Lead",
      "Learning & Development Manager",
    ],
    defaultKeywords: ["Talent Acquisition", "Employee Engagement", "HR Policies", "Performance Management", "Onboarding", "People Operations"],
  },
  {
    category: "Core Engineering",
    roles: [
      "Mechanical Engineer",
      "Civil Engineer",
      "Electrical Engineer",
      "Electronics Engineer",
      "Chemical Engineer",
      "Automobile Engineer",
      "Industrial Engineer",
      "Manufacturing Engineer",
      "Robotics Engineer",
    ],
    defaultKeywords: ["CAD Modeling", "Engineering Design", "Quality Control", "Circuit Design", "Project Management", "Manufacturing", "Safety Standards"],
  },
  {
    category: "Healthcare & Life Sciences",
    roles: [
      "Healthcare Administrator",
      "Pharmacist",
      "Biotechnology Researcher",
      "Clinical Research Associate",
      "Bioinformatics Specialist",
      "Medical Researcher",
    ],
    defaultKeywords: ["Clinical Operations", "Patient Care", "Clinical Research", "Healthcare Protocols", "Data Compliance", "Pharmacology", "Medical Analytics"],
  },
  {
    category: "Education & Academia",
    roles: [
      "Teacher",
      "Professor",
      "Academic Researcher",
      "Corporate Trainer",
      "Instructional Designer",
      "Education Consultant",
    ],
    defaultKeywords: ["Curriculum Development", "Pedagogy", "Educational Technology", "Academic Research", "Student Mentorship", "Assessment Design"],
  },
  {
    category: "Legal & Compliance",
    roles: [
      "Legal Analyst",
      "Lawyer / Attorney",
      "Legal Researcher",
      "Corporate Compliance Officer",
    ],
    defaultKeywords: ["Legal Research", "Contract Drafting", "Regulatory Compliance", "Corporate Law", "Intellectual Property", "Risk Assessment"],
  },
  {
    category: "Creative & Media",
    roles: [
      "Content Writer",
      "Copywriter",
      "Video Editor",
      "Photographer",
      "Animator",
      "Journalist",
      "Creative Director",
    ],
    defaultKeywords: ["Copywriting", "Video Editing", "Content Creation", "Storytelling", "Adobe Creative Suite", "Brand Voice"],
  },
  {
    category: "Supply Chain & Operations",
    roles: [
      "Supply Chain Analyst",
      "Procurement Specialist",
      "Logistics Manager",
      "Warehouse Operations Lead",
    ],
    defaultKeywords: ["Supply Chain Optimization", "Logistics", "Procurement", "Inventory Management", "Vendor Relations", "SLA Management"],
  },
];

const TAXONOMY_HINT_MAP: Array<{ pattern: RegExp; category: string }> = [
  { pattern: /\b(nurse|doctor|physician|medical|clinical|pharma|healthcare|therapist|hospital|biotech|bioinformatics)\b/i, category: "Healthcare & Life Sciences" },
  { pattern: /\b(finance|financial|accountant|ca\b|cpa|audit|auditor|bank|investment|tax|credit|treasury|fp&a|fintech|equity)\b/i, category: "Finance & Accounting" },
  { pattern: /\b(lawyer|attorney|legal|counsel|compliance|paralegal|contract|patent|ip\b)\b/i, category: "Legal & Compliance" },
  { pattern: /\b(teacher|professor|lecturer|educator|trainer|faculty|instructional|academic|tutor)\b/i, category: "Education & Academia" },
  { pattern: /\b(hr\b|human resources|recruiter|talent acquisition|people ops|payroll)\b/i, category: "Human Resources" },
  { pattern: /\b(marketing|seo\b|sem\b|growth|brand|social media|performance marketer|demand gen)\b/i, category: "Marketing" },
  { pattern: /\b(sales|sdr\b|bdr\b|account executive|customer success|business development)\b/i, category: "Sales & Customer Success" },
  { pattern: /\b(supply chain|logistics|procurement|inventory|warehouse|operations)\b/i, category: "Supply Chain & Operations" },
  { pattern: /\b(mechanical|civil|electrical|electronics|chemical|automobile|industrial|manufacturing|robotics|cad)\b/i, category: "Core Engineering" },
  { pattern: /\b(writer|copywriter|editor|video|photographer|animator|journalist|creative director|designer)\b/i, category: "Creative & Media" },
  { pattern: /\b(product manager|scrum|agile|program manager|project manager|ui|ux|figma)\b/i, category: "Product & Design" },
  { pattern: /\b(data analyst|business analyst|data scientist|data engineer|ml\b|ai\b|nlp|computer vision|mlops|analytics)\b/i, category: "Data & AI" },
  { pattern: /\b(software|developer|frontend|backend|full stack|devops|cloud|sre|platform|qa|cybersecurity|security engineer|architect)\b/i, category: "Technology" },
];

export function findCategoryForRole(role: string, industry?: string): CareerCategory | undefined {
  const normalized = (role || "").toLowerCase().trim();
  const indNormalized = (industry || "").toLowerCase().trim();

  for (const cat of CAREER_TAXONOMY) {
    if (cat.roles.some((r) => r.toLowerCase() === normalized || normalized.includes(r.toLowerCase()))) {
      return cat;
    }
  }
  const combined = `${normalized} ${indNormalized}`.trim();
  for (const hint of TAXONOMY_HINT_MAP) {
    if (hint.pattern.test(combined)) {
      return CAREER_TAXONOMY.find((c) => c.category === hint.category);
    }
  }
  return CAREER_TAXONOMY.find(
    (c) => indNormalized && c.category.toLowerCase().includes(indNormalized)
  );
}

export function getKeywordsForRole(role: string, industry?: string): string[] {
  const cat = findCategoryForRole(role, industry);
  if (cat) {
    return cat.defaultKeywords;
  }
  const normalized = (role || "").toLowerCase().trim();
  for (const c of CAREER_TAXONOMY) {
    if (normalized.includes(c.category.toLowerCase()) || c.defaultKeywords.some((k) => normalized.includes(k.toLowerCase()))) {
      return c.defaultKeywords;
    }
  }
  return ["Domain Expertise", "Industry Best Practices", "Strategic Execution", "Stakeholder Communication", "Project Management", "Process Improvement"];
}

export interface LinkedInProfileInput {
  targetRole: string;
  industry?: string;
  experienceLevel?: string;
  currentHeadline?: string;
  currentAbout?: string;
  skills?: string[];
  achievements?: string;
  education?: string;
  certifications?: string;
  projects?: string;
  targetLocation?: string;
  targetCompanies?: string;
}

export interface LinkedInScoreBreakdown {
  total: number; // 0-100
  headline: number; // 0-20
  about: number; // 0-20
  keywords: number; // 0-20
  experience: number; // 0-15
  skills: number; // 0-10
  completeness: number; // 0-10
  discoverability: number; // 0-5
  scoreExplanation: string;
  breakdown: {
    headline: { score: number; max: 20; issues: string[]; strengths: string[] };
    about: { score: number; max: 20; issues: string[]; strengths: string[] };
    keywords: { score: number; max: 20; matched: string[]; missing: string[] };
    experience: { score: number; max: 15; issues: string[]; strengths: string[] };
    skills: { score: number; max: 10; count: number; issues: string[] };
    completeness: { score: number; max: 10; missingFields: string[] };
    discoverability: { score: number; max: 5; issues: string[] };
  };
}

const BUZZWORDS = ["passionate", "rockstar", "ninja", "guru", "visionary", "hardworking", "go-getter", "dynamic"];
const ACTION_VERBS = ["built", "led", "architected", "optimized", "developed", "scaled", "designed", "engineered", "delivered", "implemented", "reduced", "increased", "launched"];
const METRIC_PATTERNS = [/\d+%/i, /\$\d+/i, /₹\d+/i, /\d+x/i, /\d+\s*(ms|s|sec|min|hours|days|weeks|months)/i, /\d+\s*(k|m|million|billion|users|customers|clients|requests|qps)/i];

/**
 * Deterministically scores a LinkedIn profile input out of 100 points
 */
export function scoreLinkedInProfile(input: LinkedInProfileInput): LinkedInScoreBreakdown {
  const targetRole = input.targetRole.trim().toLowerCase();
  const headline = (input.currentHeadline || "").trim();
  const about = (input.currentAbout || "").trim();
  const userSkills = (input.skills || []).map((s) => s.trim().toLowerCase()).filter(Boolean);
  const achievements = (input.achievements || "").trim();
  const projects = (input.projects || "").trim();
  const education = (input.education || "").trim();

  // -------------------------------------------------------------
  // 1. HEADLINE SCORING (Max 20 pts)
  // -------------------------------------------------------------
  let headlineScore = 0;
  const headlineIssues: string[] = [];
  const headlineStrengths: string[] = [];

  if (headline.length === 0) {
    headlineIssues.push("Headline is completely empty.");
  } else {
    // Length checks (LinkedIn limit is 220 chars; optimal is 60-180 chars)
    if (headline.length >= 30 && headline.length <= 220) {
      headlineScore += 5;
      headlineStrengths.push("Good length within LinkedIn 220-character limit.");
    } else if (headline.length < 30) {
      headlineScore += 2;
      headlineIssues.push("Headline is too short (< 30 chars) to establish domain authority.");
    } else {
      headlineScore += 2;
      headlineIssues.push("Headline exceeds LinkedIn 220-character limit.");
    }

    // Role keyword presence
    const roleTokens = targetRole.split(/\s+/).filter((t) => t.length > 2);
    const hasRoleInHeadline = roleTokens.some((token) => headline.toLowerCase().includes(token));
    if (hasRoleInHeadline) {
      headlineScore += 6;
      headlineStrengths.push("Directly targets core job title keywords.");
    } else {
      headlineIssues.push(`Missing explicit target title terms ('${input.targetRole}').`);
    }

    // Value / Metric / Domain terms
    const hasMetricInHeadline = METRIC_PATTERNS.some((p) => p.test(headline)) || headline.includes("|") || headline.includes("•");
    if (hasMetricInHeadline) {
      headlineScore += 5;
      headlineStrengths.push("Uses professional separator structure or quantified impact.");
    } else {
      headlineIssues.push("Lacks structured separator formatting or specialization areas.");
    }

    // Buzzword deduction
    const foundBuzzwords = BUZZWORDS.filter((b) => headline.toLowerCase().includes(b));
    if (foundBuzzwords.length === 0) {
      headlineScore += 4;
      headlineStrengths.push("Avoids generic buzzwords (ninja, guru, rockstar).");
    } else {
      headlineIssues.push(`Contains generic buzzwords: ${foundBuzzwords.join(", ")}.`);
    }
  }
  headlineScore = Math.min(20, Math.max(0, headlineScore));

  // -------------------------------------------------------------
  // 2. ABOUT SECTION SCORING (Max 20 pts)
  // -------------------------------------------------------------
  let aboutScore = 0;
  const aboutIssues: string[] = [];
  const aboutStrengths: string[] = [];

  if (about.length === 0) {
    aboutIssues.push("About summary is missing.");
  } else {
    // Length depth
    if (about.length >= 350) {
      aboutScore += 6;
      aboutStrengths.push("Comprehensive summary depth (> 350 characters).");
    } else if (about.length >= 150) {
      aboutScore += 3;
      aboutIssues.push("About summary is brief; expand to showcase career narrative.");
    } else {
      aboutScore += 1;
      aboutIssues.push("About section is under 150 characters.");
    }

    // Structuring / Paragraphing
    if (about.includes("\n") || about.includes("•") || about.includes("-")) {
      aboutScore += 5;
      aboutStrengths.push("Well-structured with clean paragraphing or bullet points.");
    } else {
      aboutIssues.push("Dense wall of text; use bullet points or line breaks.");
    }

    // Technical / Domain keywords in About
    const expectedKeywords = getKeywordsForRole(input.targetRole, input.industry);
    const matchedInAbout = expectedKeywords.filter((kw) => about.toLowerCase().includes(kw.toLowerCase()));
    if (matchedInAbout.length >= 3) {
      aboutScore += 5;
      aboutStrengths.push(`Rich domain keyword coverage (${matchedInAbout.length} industry terms).`);
    } else if (matchedInAbout.length >= 1) {
      aboutScore += 3;
      aboutIssues.push("Include more role-relevant domain keywords.");
    } else {
      aboutIssues.push("Lacks expected industry keywords in About section.");
    }

    // Call to action / Contact hook
    const hasCta = /reach out|contact|email|let's connect|open to|collaborate|github/i.test(about);
    if (hasCta) {
      aboutScore += 4;
      aboutStrengths.push("Includes clear networking / contact call to action.");
    } else {
      aboutIssues.push("Missing clear call-to-action or contact invitation at bottom.");
    }
  }
  aboutScore = Math.min(20, Math.max(0, aboutScore));

  // -------------------------------------------------------------
  // 3. KEYWORD MATCHING SCORING (Max 20 pts)
  // -------------------------------------------------------------
  const roleKeywords = getKeywordsForRole(input.targetRole, input.industry);
  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  const combinedText = `${headline} ${about} ${userSkills.join(" ")} ${achievements} ${projects}`.toLowerCase();

  for (const kw of roleKeywords) {
    if (combinedText.includes(kw.toLowerCase())) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const matchRatio = roleKeywords.length > 0 ? matchedKeywords.length / roleKeywords.length : 0.5;
  let keywordScore = Math.round(matchRatio * 20);
  keywordScore = Math.min(20, Math.max(0, keywordScore));

  // -------------------------------------------------------------
  // 4. EXPERIENCE & ACHIEVEMENTS SCORING (Max 15 pts)
  // -------------------------------------------------------------
  let experienceScore = 0;
  const experienceIssues: string[] = [];
  const experienceStrengths: string[] = [];

  const expText = `${achievements} ${projects}`;
  if (expText.trim().length === 0) {
    experienceIssues.push("No achievements or project bullets provided.");
  } else {
    // Action verbs
    const hasActionVerbs = ACTION_VERBS.some((v) => expText.toLowerCase().includes(v));
    if (hasActionVerbs) {
      experienceScore += 5;
      experienceStrengths.push("Uses strong active leadership verbs.");
    } else {
      experienceIssues.push("Lacks active impact verbs (built, optimized, architected).");
    }

    // Numerical metrics
    const hasMetrics = METRIC_PATTERNS.some((p) => p.test(expText));
    if (hasMetrics) {
      experienceScore += 5;
      experienceStrengths.push("Quantified accomplishments with concrete metrics.");
    } else {
      experienceIssues.push("No quantifiable numbers or percentages found in achievements.");
    }

    // Projects / Scope
    if (projects.length > 20) {
      experienceScore += 5;
      experienceStrengths.push("Concrete project references documented.");
    } else {
      experienceIssues.push("Highlight specific high-impact projects or case studies.");
    }
  }
  experienceScore = Math.min(15, Math.max(0, experienceScore));

  // -------------------------------------------------------------
  // 5. SKILLS STRATEGY SCORING (Max 10 pts)
  // -------------------------------------------------------------
  let skillsScore = 0;
  const skillsIssues: string[] = [];

  if (userSkills.length >= 8) {
    skillsScore = 10;
  } else if (userSkills.length >= 5) {
    skillsScore = 7;
    skillsIssues.push("Add at least 8 verified skills to maximize recruiter search matches.");
  } else if (userSkills.length >= 1) {
    skillsScore = 4;
    skillsIssues.push("Fewer than 5 skills listed; LinkedIn allows up to 50.");
  } else {
    skillsScore = 0;
    skillsIssues.push("No skills listed.");
  }

  // -------------------------------------------------------------
  // 6. PROFILE COMPLETENESS (Max 10 pts)
  // -------------------------------------------------------------
  let completenessScore = 0;
  const missingFields: string[] = [];

  if (headline.length > 0) completenessScore += 2;
  else missingFields.push("Headline");

  if (about.length > 0) completenessScore += 2;
  else missingFields.push("About Section");

  if (education.length > 0) completenessScore += 2;
  else missingFields.push("Education");

  if (projects.length > 0 || achievements.length > 0) completenessScore += 2;
  else missingFields.push("Projects / Work Evidence");

  if (input.targetLocation && input.targetLocation.trim().length > 0) completenessScore += 2;
  else missingFields.push("Location");

  completenessScore = Math.min(10, Math.max(0, completenessScore));

  // -------------------------------------------------------------
  // 7. DISCOVERABILITY (Max 5 pts)
  // -------------------------------------------------------------
  let discoverabilityScore = 0;
  const discoverabilityIssues: string[] = [];

  if (targetRole.length > 0 && headline.toLowerCase().includes(targetRole.split(" ")[0])) {
    discoverabilityScore += 3;
  } else {
    discoverabilityIssues.push("Primary job title is not in the first 40 characters of headline.");
  }

  if (input.targetLocation && (input.targetLocation.includes("Remote") || input.targetLocation.includes(","))) {
    discoverabilityScore += 2;
  } else {
    discoverabilityIssues.push("Specify a standard metro region or Remote preference.");
  }
  discoverabilityScore = Math.min(5, Math.max(0, discoverabilityScore));

  // -------------------------------------------------------------
  // TOTAL MATHEMATICAL SUM
  // -------------------------------------------------------------
  const total = headlineScore + aboutScore + keywordScore + experienceScore + skillsScore + completenessScore + discoverabilityScore;

  let explanation = "";
  if (total >= 85) {
    explanation = "Top Tier: Your profile exhibits strong recruiter search indexing, active metrics, and clear domain specialization.";
  } else if (total >= 70) {
    explanation = "Competitive: Solid foundation, but adding quantifiable metrics and pinning high-demand skills will boost inbound recruiter messages.";
  } else if (total >= 50) {
    explanation = "Needs Optimization: Missing key role-specific search terms and structured impact bullets. Follow the action plan below.";
  } else {
    explanation = "Incomplete: Critical sections (headline, about, metrics) require immediate optimization to appear in recruiter searches.";
  }

  return {
    total,
    headline: headlineScore,
    about: aboutScore,
    keywords: keywordScore,
    experience: experienceScore,
    skills: skillsScore,
    completeness: completenessScore,
    discoverability: discoverabilityScore,
    scoreExplanation: explanation,
    breakdown: {
      headline: { score: headlineScore, max: 20, issues: headlineIssues, strengths: headlineStrengths },
      about: { score: aboutScore, max: 20, issues: aboutIssues, strengths: aboutStrengths },
      keywords: { score: keywordScore, max: 20, matched: matchedKeywords, missing: missingKeywords },
      experience: { score: experienceScore, max: 15, issues: experienceIssues, strengths: experienceStrengths },
      skills: { score: skillsScore, max: 10, count: userSkills.length, issues: skillsIssues },
      completeness: { score: completenessScore, max: 10, missingFields },
      discoverability: { score: discoverabilityScore, max: 5, issues: discoverabilityIssues },
    },
  };
}
