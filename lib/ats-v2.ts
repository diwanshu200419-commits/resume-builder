import type { ATSAnalysisResult, ATSV2ScoreBreakdown, ATSV2RequirementMatch, ATSV2PriorityFix } from "@/types";

const ROLE_KEYWORDS_BY_DOMAIN: Array<{ pattern: RegExp; keywords: string[] }> = [
  { pattern: /(account|chartered|ca\b|audit|tax|finance|fp&a|cpa|cfa|banking|treasury)/i, keywords: ["Financial Modeling", "FP&A", "Accounting", "Audit", "Reconciliation", "P&L", "Budgeting", "Excel"] },
  { pattern: /(sales|business dev|bdr|sdr|account exec|account manager|revenue)/i, keywords: ["B2B Sales", "Pipeline Management", "CRM", "Salesforce", "Contract Negotiation", "Quota Attainment", "Client Retention"] },
  { pattern: /(market|seo|sem|growth|brand|social media|content|copywrit)/i, keywords: ["Growth Marketing", "SEO", "Campaign Strategy", "Google Analytics", "Conversion Optimization", "Content Strategy", "CAC & ROAS"] },
  { pattern: /(hr|human resource|recruit|talent|people ops|hrbp)/i, keywords: ["Talent Acquisition", "Onboarding", "Employee Relations", "Performance Management", "HRIS", "HR Policies"] },
  { pattern: /(operat|supply chain|logistic|procure|warehouse|inventory|fulfillment)/i, keywords: ["Supply Chain", "Logistics", "Procurement", "Inventory Management", "Vendor Management", "SLA Compliance", "ERP"] },
  { pattern: /(nurse|doctor|mbbs|clinical|pharmac|medical|healthcare|hospital)/i, keywords: ["Patient Care", "Clinical Assessment", "Healthcare Protocols", "EMR / EHR", "HIPAA Compliance", "Treatment Planning"] },
  { pattern: /(teacher|professor|lecturer|instructor|educat|tutor|faculty)/i, keywords: ["Curriculum Development", "Pedagogy", "Student Assessment", "Classroom Management", "Mentorship", "EdTech"] },
  { pattern: /(legal|lawyer|attorney|counsel|paralegal|compliance)/i, keywords: ["Contract Drafting", "Legal Research", "Regulatory Compliance", "Due Diligence", "Corporate Law", "Risk Mitigation"] },
  { pattern: /(civil|mechanical|electrical|structural|industrial|manufacturing|autocad)/i, keywords: ["AutoCAD", "Engineering Design", "Quality Control", "Project Management", "Site Supervision", "Safety Compliance"] },
  { pattern: /(product manager|product owner|scrum|project manager)/i, keywords: ["Product Strategy", "Roadmap", "User Research", "Agile", "Cross-functional Leadership", "Stakeholder Management"] },
  { pattern: /(data|analyst|analytics|ml|ai|machine learning|scientist|bi )/i, keywords: ["Python", "SQL", "Data Modeling", "Machine Learning", "Tableau", "Power BI", "Statistical Analysis"] },
  { pattern: /(software|developer|frontend|backend|fullstack|devops|cloud|sre|qa)/i, keywords: ["TypeScript", "React", "Node.js", "REST APIs", "SQL", "Git", "Cloud Infrastructure", "Testing"] },
];

function getRoleKeywords(targetRole: string): string[] {
  for (const entry of ROLE_KEYWORDS_BY_DOMAIN) {
    if (entry.pattern.test(targetRole)) return entry.keywords;
  }
  return ["Project Management", "Stakeholder Management", "Process Optimization", "Communication", "Analytics"];
}

export const TECHNICAL_ALIASES: Record<string, string> = {
  // JavaScript ecosystem
  "react.js": "react", "reactjs": "react", "react": "react",
  "node": "nodejs", "node.js": "nodejs", "nodejs": "nodejs",
  "next.js": "nextjs", "nextjs": "nextjs",
  "vue.js": "vue", "vuejs": "vue", "vue": "vue",
  "angular": "angular", "angularjs": "angular",
  "express.js": "express", "expressjs": "express", "express": "express",
  "javascript": "javascript", "js": "javascript",
  "typescript": "typescript", "ts": "typescript",
  "webpack": "webpack", "vite": "vite", "babel": "babel",
  "tailwind": "tailwind", "tailwindcss": "tailwind",

  // Python ecosystem
  "python": "python", "django": "django", "flask": "flask",
  "fastapi": "fastapi", "pytorch": "pytorch", "tensorflow": "tensorflow",
  "scikit-learn": "scikit_learn", "sklearn": "scikit_learn", "pandas": "pandas",
  "numpy": "numpy", "langchain": "langchain",

  // Databases
  "postgresql": "postgresql", "postgres": "postgresql", "psql": "postgresql",
  "mongodb": "mongodb", "mongo": "mongodb",
  "mysql": "mysql", "sqlite": "sqlite", "redis": "redis",
  "elasticsearch": "elasticsearch", "cassandra": "cassandra",
  "dynamodb": "dynamodb", "firestore": "firestore",

  // Cloud & DevOps
  "aws": "aws", "amazon web services": "aws",
  "gcp": "gcp", "google cloud": "gcp",
  "azure": "azure",
  "docker": "docker", "containerization": "docker",
  "kubernetes": "kubernetes", "k8s": "kubernetes",
  "terraform": "terraform", "ansible": "ansible",
  "ci/cd": "cicd", "cicd": "cicd", "github actions": "github_actions",
  "jenkins": "jenkins", "vercel": "vercel", "netlify": "netlify",

  // APIs & Architecture
  "rest": "rest_api", "restful": "rest_api", "rest api": "rest_api",
  "graphql": "graphql", "grpc": "grpc",
  "microservices": "microservices", "serverless": "serverless",
  "websockets": "websockets", "websocket": "websockets",

  // Other languages
  "java": "java", "golang": "golang", "go": "golang",
  "c++": "cpp", "cpp": "cpp", "c#": "csharp", "csharp": "csharp",
  "rust": "rust", "kotlin": "kotlin", "swift": "swift", "scala": "scala",
  "ruby": "ruby", "php": "php",

  // Markup / styling
  "html": "html", "css": "css", "sass": "sass", "scss": "sass",

  // Data / ML
  "machine learning": "machine_learning", "ml": "machine_learning",
  "deep learning": "deep_learning", "nlp": "nlp",
  "sql": "sql", "nosql": "nosql",

  // Auth & security
  "oauth": "oauth", "jwt": "jwt", "oauth2": "oauth",
  "authentication": "authentication", "authorization": "authorization",

  // Testing
  "jest": "jest", "cypress": "cypress", "playwright": "playwright",
  "selenium": "selenium", "pytest": "pytest",

  // Tooling / misc
  "git": "git", "github": "git", "gitlab": "git",
  "linux": "linux", "unix": "unix", "bash": "bash",
  "agile": "agile", "scrum": "scrum", "jira": "jira",
  "figma": "figma",
};

// Cross-domain professional skill aliases & competencies for non-tech evaluation
export const CROSS_DOMAIN_SKILLS: string[] = [
  // Finance & Accounting
  "accounting", "financial modeling", "financial reporting", "fp&a", "p&l", "balance sheet",
  "reconciliation", "variance analysis", "cash flow", "forecasting", "budgeting", "audit",
  "statutory audit", "internal audit", "taxation", "gst", "income tax", "tds", "ifrs",
  "ind as", "gaap", "tally", "sap", "quickbooks", "zoho books", "bloomberg", "valuation",
  "portfolio management", "equity research", "risk management", "treasury", "payroll", "cpa", "cfa",
  // Marketing & Growth
  "seo", "sem", "google ads", "meta ads", "google analytics", "ga4", "semrush", "ahrefs",
  "hubspot", "marketo", "mailchimp", "content marketing", "copywriting", "brand strategy",
  "social media", "performance marketing", "conversion rate optimization", "cro", "roas",
  "cac", "ltv", "email marketing", "lead generation", "a/b testing", "canva", "adobe",
  // Sales & Business Development
  "b2b sales", "b2c sales", "saas sales", "enterprise sales", "pipeline management",
  "salesforce", "crm", "cold calling", "prospecting", "account management", "client retention",
  "contract negotiation", "quota attainment", "acv", "arr", "mrr", "upselling", "renewal",
  // HR & Talent
  "talent acquisition", "full-cycle recruiting", "sourcing", "linkedin recruiter", "onboarding",
  "employee engagement", "employee relations", "performance management", "compensation",
  "benefits administration", "hris", "darwinbox", "workday", "successfactors", "enps",
  "labor law", "policy compliance", "learning and development",
  // Operations & Supply Chain
  "supply chain", "logistics", "procurement", "inventory management", "vendor management",
  "warehouse management", "wms", "erp", "oracle", "six sigma", "lean", "kaizen",
  "sla management", "quality assurance", "quality control", "process optimization", "fulfillment",
  // Healthcare & Clinical
  "patient care", "clinical assessment", "triage", "icu", "emergency care", "ehr", "emr",
  "epic", "hipaa", "bls", "acls", "medication administration", "pharmacology", "infection control",
  "treatment planning", "telemetry", "wound care", "clinical research", "gcp",
  // Education & Training
  "curriculum development", "lesson planning", "pedagogy", "classroom management", "lms",
  "student assessment", "mentoring", "instructional design", "edtech", "special education",
  // Legal & Compliance
  "contract drafting", "legal research", "regulatory compliance", "corporate law", "litigation",
  "due diligence", "intellectual property", "gdpr", "dpdp", "arbitration", "risk mitigation",
  // Core Engineering & Manufacturing
  "autocad", "solidworks", "revit", "ansys", "matlab", "catia", "bim", "hvac", "plc",
  "scada", "cnc", "structural design", "site supervision", "boq", "estimation", "iso 9001",
  // Universal Analytics & Tools
  "excel", "microsoft excel", "vlookup", "pivot tables", "power bi", "tableau", "looker",
  "powerpoint", "project management", "stakeholder management", "cross-functional",
];

// Generic job-description words that look like skills but are not
export const JUNK_TERMS = new Set([
  "senior", "junior", "engineer", "developer", "full", "stack", "backend", "frontend",
  "software", "web", "applications", "application", "scalable", "performance",
  "high-performance", "infrastructure", "cloud", "services", "service", "platform",
  "systems", "system", "solutions", "solution", "tools", "tool", "technologies",
  "technology", "tech", "data", "code", "coding", "programming", "digital",
  "products", "product", "projects", "project", "features", "feature",
  "environment", "environments", "practices", "best",
  "role", "position", "team", "teams", "company", "organization",
  "hands-on", "fast-paced", "startup", "communication", "skills",
  "ability", "knowledge", "understanding", "excellent", "strong",
  "proficient", "proficiency", "experience", "relevant", "related",
  "modern", "latest", "current", "various", "multiple", "general",
  "architecture", "patterns", "design", "principles",
  "frameworks", "framework", "library", "libraries",
]);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Boundary-safe term matching so short tokens like 'go', 'ai', 'ml', 'rn', 'ca'
 * do not falsely match inside ordinary words like 'good', 'email', 'html', 'intern', 'education',
 * while preserving symbol-heavy terms like 'c++', 'ci/cd', 'p&l', 'node.js'.
 */
export function hasTermMatch(lowerText: string, rawTerm: string): boolean {
  const term = rawTerm.trim().toLowerCase();
  if (!term || !lowerText) return false;
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegExp(term)}(?=$|[^a-z0-9])`, "i");
  return pattern.test(lowerText);
}

// Build reverse alias lookup so checking "nodejs" also matches "node.js" in text
const CANONICAL_TO_VARIANTS = new Map<string, string[]>();
for (const [variant, canonical] of Object.entries(TECHNICAL_ALIASES)) {
  const list = CANONICAL_TO_VARIANTS.get(canonical) || [];
  list.push(variant);
  CANONICAL_TO_VARIANTS.set(canonical, list);
}

function hasSkillOrAlias(lowerText: string, skill: string): { matched: boolean; via?: string } {
  const clean = skill.trim().toLowerCase();
  if (!clean) return { matched: false };
  if (hasTermMatch(lowerText, clean)) return { matched: true };

  const canonical = TECHNICAL_ALIASES[clean] || clean;
  if (canonical !== clean && hasTermMatch(lowerText, canonical)) {
    return { matched: true, via: canonical };
  }

  const variants = CANONICAL_TO_VARIANTS.get(canonical);
  if (variants) {
    for (const v of variants) {
      if (v !== clean && hasTermMatch(lowerText, v)) {
        return { matched: true, via: v };
      }
    }
  }
  return { matched: false };
}

export interface MatchResult {
  matchCount: number;
  totalKeywords: number;
  matchPercentage: number;
  matchedKeywords: string[];
  missingKeywords: string[];
}

export function matchEvidence(candidateText: string, targetKeywords: string[]): MatchResult {
  if (!candidateText || !targetKeywords || targetKeywords.length === 0) {
    return {
      matchCount: 0,
      totalKeywords: targetKeywords?.length || 0,
      matchPercentage: 0,
      matchedKeywords: [],
      missingKeywords: targetKeywords || [],
    };
  }

  const lowerText = candidateText.toLowerCase();
  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  for (const kw of targetKeywords) {
    const res = hasSkillOrAlias(lowerText, kw);
    if (res.matched) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const totalKeywords = targetKeywords.length;
  const matchCount = matchedKeywords.length;
  const matchPercentage = totalKeywords > 0 ? matchCount / totalKeywords : 0;

  return {
    matchCount,
    totalKeywords,
    matchPercentage,
    matchedKeywords,
    missingKeywords,
  };
}

export type IndustryProfileKey =
  | "tech"
  | "finance"
  | "marketing"
  | "healthcare"
  | "executive"
  | "sales"
  | "hr"
  | "operations"
  | "education"
  | "legal"
  | "engineering"
  | "general";

export const INDUSTRY_PROFILES: Record<
  IndustryProfileKey,
  {
    name: string;
    weights: {
      skills: number;
      experience: number;
      semantic: number;
      projects: number;
      education: number;
      structure: number;
      impact: number;
    };
    keywords: string[];
  }
> = {
  tech: {
    name: "Tech & Software Engineering",
    weights: { skills: 35, experience: 15, semantic: 15, projects: 15, education: 5, structure: 10, impact: 5 },
    keywords: ["react", "node", "node.js", "python", "java", "aws", "docker", "developer", "software", "api", "database", "git", "code", "typescript", "kubernetes"],
  },
  finance: {
    name: "Finance, Banking & Accounting",
    weights: { skills: 20, experience: 25, semantic: 10, projects: 5, education: 5, structure: 10, impact: 25 },
    keywords: ["finance", "banking", "financial", "accounting", "audit", "portfolio", "investment", "equity", "p&l", "revenue", "roi", "cpa", "cfa", "gst", "tally", "ifrs", "taxation", "chartered accountant"],
  },
  marketing: {
    name: "Marketing, Growth & Creative",
    weights: { skills: 20, experience: 15, semantic: 25, projects: 5, education: 5, structure: 10, impact: 20 },
    keywords: ["marketing", "seo", "sem", "growth", "campaign", "social media", "content", "brand", "conversion", "cac", "funnel", "copywriting", "roas", "google ads", "hubspot"],
  },
  healthcare: {
    name: "Healthcare, Clinical & Nursing",
    weights: { skills: 25, experience: 25, semantic: 10, projects: 5, education: 20, structure: 10, impact: 5 },
    keywords: ["patient", "clinical", "nursing", "hospital", "medical", "healthcare", "hipaa", "treatment", "care", "doctor", "rn", "license", "triage", "icu", "pharmacist", "mbbs"],
  },
  executive: {
    name: "Executive & Senior Leadership",
    weights: { skills: 15, experience: 25, semantic: 20, projects: 5, education: 5, structure: 10, impact: 20 },
    keywords: ["director", "vp", "chief", "ceo", "cto", "cfo", "coo", "head of", "strategy", "roadmap", "leadership", "budget", "p&l", "governance", "cross-functional", "board"],
  },
  sales: {
    name: "Sales & Business Development",
    weights: { skills: 20, experience: 25, semantic: 15, projects: 5, education: 5, structure: 10, impact: 20 },
    keywords: ["sales", "b2b", "business development", "pipeline", "quota", "crm", "salesforce", "hubspot", "account executive", "sdr", "bdr", "closing", "prospecting", "negotiation", "acv", "arr"],
  },
  hr: {
    name: "HR & Talent Acquisition",
    weights: { skills: 25, experience: 25, semantic: 15, projects: 5, education: 5, structure: 10, impact: 15 },
    keywords: ["human resources", "hr", "talent acquisition", "recruiter", "recruitment", "onboarding", "employee relations", "enps", "darwinbox", "workday", "payroll", "hrbp", "appraisal"],
  },
  operations: {
    name: "Operations & Supply Chain",
    weights: { skills: 25, experience: 25, semantic: 15, projects: 5, education: 5, structure: 10, impact: 15 },
    keywords: ["operations", "supply chain", "logistics", "procurement", "inventory", "warehouse", "vendor", "sla", "erp", "sap", "fulfillment", "lean", "six sigma"],
  },
  education: {
    name: "Education & Academia",
    weights: { skills: 20, experience: 25, semantic: 20, projects: 5, education: 15, structure: 10, impact: 5 },
    keywords: ["teacher", "professor", "lecturer", "instructor", "curriculum", "pedagogy", "classroom", "students", "syllabus", "teaching", "academic", "b.ed", "edtech"],
  },
  legal: {
    name: "Legal & Compliance",
    weights: { skills: 25, experience: 25, semantic: 15, projects: 5, education: 15, structure: 10, impact: 5 },
    keywords: ["legal", "counsel", "attorney", "lawyer", "paralegal", "contracts", "litigation", "compliance", "regulatory", "llb", "llm", "corporate law", "intellectual property"],
  },
  engineering: {
    name: "Core & Industrial Engineering",
    weights: { skills: 30, experience: 20, semantic: 15, projects: 15, education: 5, structure: 10, impact: 5 },
    keywords: ["mechanical", "civil", "electrical", "structural", "autocad", "solidworks", "revit", "ansys", "hvac", "cad", "manufacturing", "site engineer", "commissioning", "plc"],
  },
  general: {
    name: "General / Standard Model",
    weights: { skills: 30, experience: 20, semantic: 15, projects: 10, education: 5, structure: 10, impact: 10 },
    keywords: [],
  },
};

export const ATS_SCORING_WEIGHTS = INDUSTRY_PROFILES.general.weights;

const METRIC_EXAMPLES_BY_INDUSTRY: Record<IndustryProfileKey, string> = {
  tech: "percentages, latency reductions, user scale, or time saved (e.g., 'Reduced API latency by 35% for 120k users')",
  finance: "monetary amounts, % variance, cost savings, or close-cycle time (e.g., 'Cut monthly close cycle from 9 to 5 days; saved ₹18L')",
  marketing: "conversion rate %, ROAS/ROI, CAC reduction, or traffic growth (e.g., 'Grew organic signups by 42% and lowered CAC by 22%')",
  healthcare: "patient caseload, response times, safety compliance %, or readmission reduction (e.g., 'Managed 18-bed ICU unit with 99% protocol compliance')",
  executive: "revenue growth, P&L impact, team scale, or budget efficiency (e.g., 'Scaled ₹45Cr business unit by 28% YoY across 60+ staff')",
  sales: "quota attainment %, pipeline value, win rate, or deal size (e.g., 'Achieved 124% quarterly quota; closed ₹1.4Cr in ARR')",
  hr: "time-to-hire days, retention rate %, hiring volume, or eNPS lift (e.g., 'Reduced time-to-hire by 30% across 45 annual hires')",
  operations: "SLA compliance %, turnaround time, cost reduction, or inventory accuracy (e.g., 'Improved on-time SLA to 98.5% while cutting unit costs by 14%')",
  education: "student cohort size, exam pass rate %, curriculum hours, or engagement lift (e.g., 'Taught 180+ students and raised pass rate from 78% to 94%')",
  legal: "contract volume, turnaround days, compliance score, or dispute savings (e.g., 'Reviewed 200+ commercial contracts; cut SLA turnaround by 40%')",
  engineering: "defect reduction %, safety factor, material savings, or project throughput (e.g., 'Reduced material waste by 16% across 12 construction sites')",
  general: "percentages, currency impact, volume handled, or time saved (e.g., 'Streamlined reporting workflow, cutting turnaround time by 35%')",
};

export function detectIndustryProfile(text: string): IndustryProfileKey {
  const lower = text.toLowerCase();
  let bestMatch: IndustryProfileKey = "general";
  let maxCount = 0;

  for (const [key, config] of Object.entries(INDUSTRY_PROFILES)) {
    if (key === "general") continue;
    let count = 0;
    for (const kw of config.keywords) {
      if (hasTermMatch(lower, kw)) count++;
    }
    if (count > maxCount) {
      maxCount = count;
      bestMatch = key as IndustryProfileKey;
    }
  }

  return maxCount >= 2 ? bestMatch : "general";
}

// Enforce exact 100 weight validation across all industry profiles
for (const [profKey, profConfig] of Object.entries(INDUSTRY_PROFILES)) {
  const sum = Object.values(profConfig.weights).reduce((a, b) => a + b, 0);
  if (sum !== 100) {
    throw new Error(`INDUSTRY_PROFILES weights for '${profKey}' must sum to 100, got ${sum}`);
  }
}

export function normalizeSkill(term: string): string {
  const clean = term.toLowerCase().trim().replace(/[^a-z0-9.+#\s-]/g, "");
  return TECHNICAL_ALIASES[clean] || clean;
}

export function detectCandidateContext(resumeText: string): "Fresher/Student" | "Early Career" | "Experienced" | "Senior/Lead" {
  const lower = resumeText.toLowerCase();
  const isSenior = /\b(senior|staff|principal|lead|head|architect|manager|director|vp|chief|partner|consultant)\b/i.test(lower);
  if (isSenior) return "Senior/Lead";

  const isFresher = /\b(student|fresher|undergraduate|b\.tech|btech|b\.com|bcom|bba|bca|intern|internship|entry-level|graduate 2024|graduate 2025|graduate 2026|pursuing)\b/i.test(lower);
  if (isFresher) return "Fresher/Student";

  const dates = lower.match(/\b(20\d\d|19\d\d)\b/g) || [];
  if (dates.length >= 4) return "Experienced";
  return "Early Career";
}

export function evaluateATSV2(
  resumeText: string,
  jobDescription?: string,
  aiSemanticBoost: number = 0,
  inputIndustryProfile?: IndustryProfileKey,
  targetRole?: string
): ATSAnalysisResult {
  const trimmedJD = (jobDescription || "").trim();
  const trimmedRole = (targetRole || "").trim();
  const hasJD = trimmedJD.length > 20;
  const candidateContext = detectCandidateContext(resumeText);
  const industryKey: IndustryProfileKey =
    inputIndustryProfile || detectIndustryProfile(`${resumeText} ${trimmedRole} ${trimmedJD}`);
  const profileConfig = INDUSTRY_PROFILES[industryKey] || INDUSTRY_PROFILES.general;
  const weights = profileConfig.weights;

  const resumeLower = resumeText.toLowerCase();
  const jdLower = trimmedJD.toLowerCase();

  // ----------------------------------------------------
  // Section Parsing & Source Evidence Extraction
  // ----------------------------------------------------
  const resumeLines = resumeText.split("\n").map((l) => l.trim()).filter(Boolean);
  let currentSection: "Experience" | "Projects" | "Skills" | "Education" | "Summary" | "Achievements" = "Summary";

  const sectionLines: Record<string, string[]> = {
    Experience: [],
    Projects: [],
    Skills: [],
    Education: [],
    Summary: [],
    Achievements: [],
  };

  for (const line of resumeLines) {
    const lLower = line.toLowerCase();
    if (/^\s*(summary|professional summary|career summary|profile|objective|career objective|about me)\b[:\s-]*$/i.test(lLower)
      || /^\s*(professional summary|career objective|executive summary)\b/i.test(lLower)) {
      currentSection = "Summary";
      continue;
    }
    if (/^\s*(experience|work experience|employment|employment history|work history|professional experience|clinical experience|teaching experience|internships?)\b/i.test(lLower)) {
      currentSection = "Experience";
      continue;
    }
    if (/^\s*(projects|personal projects|key projects|academic projects|key initiatives|case studies|campaigns)\b/i.test(lLower)) {
      currentSection = "Projects";
      continue;
    }
    if (/^\s*(skills|technical skills|core skills|key skills|technologies|core competencies|areas of expertise|competencies|tools & technologies)\b/i.test(lLower)) {
      currentSection = "Skills";
      continue;
    }
    if (/^\s*(education|academic background|certifications|degrees|licenses|qualifications|education & certifications)\b/i.test(lLower)) {
      currentSection = "Education";
      continue;
    }
    if (/^\s*(achievements|accomplishments|awards|honors|publications|volunteer|extracurricular)\b/i.test(lLower)) {
      currentSection = "Achievements";
      continue;
    }
    sectionLines[currentSection].push(line);
  }

  // Detect structured evidence vs bare keyword stuffing
  const totalWords = resumeText.trim().split(/\s+/).filter(Boolean).length;
  const hasStructuredEvidence =
    sectionLines.Experience.length > 0 ||
    sectionLines.Projects.length > 0 ||
    sectionLines.Achievements.length > 0 ||
    totalWords >= 45;

  // ----------------------------------------------------
  // 1. SKILLS MATCH (BASE MAX 30 -> SCALED TO weights.skills)
  // ----------------------------------------------------
  const detailedRequirements: ATSV2RequirementMatch[] = [];
  const matchedMustHaves: string[] = [];
  const missingMustHaves: string[] = [];
  const matchedPreferred: string[] = [];
  const missingPreferred: string[] = [];

  let skillsScoreRaw = 0;

  if (hasJD) {
    const jdPhrases = jdLower.split(/[.\n,;!?()[\]{}]+/).map((s) => s.trim()).filter(Boolean);

    const stopwords = new Set([
      "the", "a", "an", "and", "or", "for", "with", "in", "on", "at", "to", "of",
      "required", "preferred", "experience", "work", "ability", "strong", "good",
      "team", "role", "candidate", "responsibilities", "requirements", "knowledge",
      "years", "plus", "must", "have", "building", "working", "using", "support",
      "looking", "will", "our", "your", "you", "we", "are", "is", "be", "that",
      "this", "also", "well", "key", "high", "new", "large", "across", "within",
      "help", "ensure", "design", "develop", "build", "create", "lead", "manage",
      "implement", "include", "provide", "maintain", "deliver", "collaborate",
      "communicate", "understand", "join", "apply", "demonstrate", "drive",
      "minimum", "bachelor", "master", "degree", "equivalent", "seeking", "hiring",
      "ability", "excellent", "written", "verbal", "interpersonal", "detail",
      "oriented", "self", "motivated", "fast", "paced", "multi", "tasking",
    ]);

    const termCounts = new Map<string, number>();

    for (const phrase of jdPhrases) {
      const words = phrase
        .split(/\s+/)
        .map((w) => w.replace(/[^a-z0-9.+#&-]/g, ""))
        .filter((w) => w.length > 1);

      for (const w of words) {
        const norm = normalizeSkill(w);
        if (norm.length > 1 && !stopwords.has(norm) && !JUNK_TERMS.has(norm) && !JUNK_TERMS.has(w)) {
          termCounts.set(norm, (termCounts.get(norm) || 0) + 1);
        }
      }

      // Capture two-word compound skills across ALL domains (e.g. "financial modeling", "patient care", "b2b sales", "supply chain", "machine learning")
      for (let i = 0; i < words.length - 1; i++) {
        const twoWord = `${words[i]} ${words[i + 1]}`;
        const norm = normalizeSkill(twoWord);
        const w1 = words[i].replace(/[^a-z0-9]/g, "");
        const w2 = words[i + 1].replace(/[^a-z0-9]/g, "");
        const isDomainCompound =
          CROSS_DOMAIN_SKILLS.includes(twoWord) ||
          Boolean(TECHNICAL_ALIASES[twoWord]) ||
          /[0-9.+#]/.test(twoWord) ||
          Boolean(TECHNICAL_ALIASES[w1]) ||
          Boolean(TECHNICAL_ALIASES[w2]);

        if (
          norm.length > 3 &&
          !stopwords.has(w1) &&
          !stopwords.has(w2) &&
          !JUNK_TERMS.has(w1) &&
          !JUNK_TERMS.has(w2) &&
          isDomainCompound
        ) {
          termCounts.set(norm, (termCounts.get(norm) || 0) + 2);
        }
      }
    }

    const extractedSkills = Array.from(termCounts.entries())
      .filter(([key]) => key.length <= 30 && !JUNK_TERMS.has(key))
      .sort((a, b) => b[1] - a[1])
      .map(([key]) => key)
      .slice(0, 20);

    let mustHavePoints = 0;
    let mustHaveMax = 0;
    let prefPoints = 0;
    let prefMax = 0;

    extractedSkills.forEach((skill, idx) => {
      const isMustHave = idx < 10;
      const termWeight = isMustHave ? 2.0 : 1.0;

      if (isMustHave) mustHaveMax += termWeight;
      else prefMax += termWeight;

      const match = hasSkillOrAlias(resumeLower, skill);
      const sectionMatch =
        sectionLines.Skills.some((l) => hasTermMatch(l.toLowerCase(), skill)) ||
        sectionLines.Experience.some((l) => hasTermMatch(l.toLowerCase(), skill)) ||
        sectionLines.Projects.some((l) => hasTermMatch(l.toLowerCase(), skill)) ||
        sectionLines.Achievements.some((l) => hasTermMatch(l.toLowerCase(), skill));

      const evidenceMultiplier = hasStructuredEvidence ? 1.0 : 0.7;

      if (match.matched && !match.via) {
        if (isMustHave) {
          mustHavePoints += termWeight * evidenceMultiplier;
          matchedMustHaves.push(skill);
        } else {
          prefPoints += termWeight * evidenceMultiplier;
          matchedPreferred.push(skill);
        }
      } else if (match.matched && match.via) {
        const partialWeight = termWeight * 0.85 * evidenceMultiplier;
        if (isMustHave) {
          mustHavePoints += partialWeight;
          matchedMustHaves.push(`${skill} (via ${match.via})`);
        } else {
          prefPoints += partialWeight;
          matchedPreferred.push(`${skill} (via ${match.via})`);
        }
      } else {
        if (isMustHave) missingMustHaves.push(skill);
        else missingPreferred.push(skill);
      }

      detailedRequirements.push({
        name: skill,
        category: isMustHave ? "must_have" : "preferred",
        matched: match.matched,
        evidenceSource: sectionMatch ? "Skills" : undefined,
      });
    });

    const mustRatio = mustHaveMax > 0 ? mustHavePoints / mustHaveMax : 1.0;
    const prefRatio = prefMax > 0 ? prefPoints / prefMax : 1.0;
    skillsScoreRaw = Math.round(mustRatio * 22 + prefRatio * 8);
  } else {
    // Domain-Agnostic Quality Mode (No JD provided, optional targetRole)
    const matchedDomainSet = new Set<string>();

    for (const k of Object.keys(TECHNICAL_ALIASES)) {
      if (hasTermMatch(resumeLower, k)) matchedDomainSet.add(TECHNICAL_ALIASES[k] || k);
    }
    for (const k of CROSS_DOMAIN_SKILLS) {
      if (hasTermMatch(resumeLower, k)) matchedDomainSet.add(k);
    }
    for (const k of profileConfig.keywords) {
      if (hasTermMatch(resumeLower, k)) matchedDomainSet.add(k);
    }

    // Parse explicit skill tokens listed in the candidate's Skills section across ANY field
    const explicitSkillItems = sectionLines.Skills
      .join(",")
      .split(/[,|•;/\n]+/)
      .map((s) => s.replace(/^[^:]{1,25}:\s*/, "").trim())
      .filter((s) => s.length >= 2 && s.length <= 40 && !JUNK_TERMS.has(s.toLowerCase()));

    for (const item of explicitSkillItems) {
      matchedDomainSet.add(item.toLowerCase());
    }

    // If a targetRole was supplied without a full JD, check taxonomy role keywords cleanly
    if (trimmedRole.length >= 2) {
      const roleKeywords = getRoleKeywords(trimmedRole);
      for (const rk of roleKeywords) {
        const res = hasSkillOrAlias(resumeLower, rk);
        if (res.matched) {
          matchedPreferred.push(rk);
          matchedDomainSet.add(rk.toLowerCase());
        } else {
          missingPreferred.push(rk);
        }
        detailedRequirements.push({
          name: rk,
          category: "preferred",
          matched: res.matched,
          evidenceSource: res.matched ? "Skills" : undefined,
        });
      }
    }

    matchedMustHaves.push(...Array.from(matchedDomainSet).slice(0, 10));
    const uniqueSkillCount = matchedDomainSet.size;
    const sectionBonus = sectionLines.Skills.length > 0 ? 4 : 0;
    const evidenceMultiplier = hasStructuredEvidence ? 1.0 : 0.75;
    skillsScoreRaw = Math.min(30, Math.round((Math.min(26, Math.max(8, uniqueSkillCount * 2.5 + sectionBonus))) * evidenceMultiplier));
  }

  // ----------------------------------------------------
  // 2. EXPERIENCE RELEVANCE (BASE MAX 20)
  // ----------------------------------------------------
  let experienceScoreRaw = 0;
  const isSeniorJd = /\b(senior|staff|principal|lead|head|architect|manager|director|vp|chief)\b/i.test(jdLower + " " + trimmedRole.toLowerCase());
  const hasSenioritySignals =
    /\b(architected|spearheaded|led|mentored|directed|managed|owned|oversaw|forecasted|reconciled|negotiated|closed|p&l|budget|strategy|roadmap|cross-functional)\b/i.test(
      resumeLower
    );

  if (candidateContext === "Fresher/Student") {
    const projectBulletCount = sectionLines.Projects.length + sectionLines.Achievements.length;
    const expCount = sectionLines.Experience.length;
    const internshipCount = (resumeLower.match(/\bintern(ship)?\b/g) || []).length;
    experienceScoreRaw = Math.min(20, Math.round(9 + projectBulletCount * 1.5 + expCount * 1.5 + internshipCount * 3));
  } else {
    const expBulletCount = sectionLines.Experience.length;
    const baseExpScore = expBulletCount > 0 ? Math.min(16, 6 + expBulletCount * 2) : totalWords >= 80 ? 8 : 4;
    const seniorityBonus = isSeniorJd ? (hasSenioritySignals ? 4 : 0) : hasSenioritySignals ? 4 : 3;
    experienceScoreRaw = Math.min(20, baseExpScore + seniorityBonus);
  }

  // ----------------------------------------------------
  // 3. SEMANTIC / RESPONSIBILITY MATCH (BASE MAX 15)
  // ----------------------------------------------------
  let semanticScoreRaw = 0;
  const semanticVerbPattern =
    /\b(build|develop|architect|design|manage|optimize|scale|deploy|lead|collaborate|test|integrate|deliver|analyze|audit|reconcile|forecast|market|sell|close|negotiate|recruit|onboard|train|teach|instruct|treat|diagnose|coordinate|draft|advise|execute|research|launch|streamline|plan|budget)\b/g;

  if (hasJD) {
    const jdVerbs = jdLower.match(semanticVerbPattern) || [];
    const verbSet = Array.from(new Set(jdVerbs));
    if (verbSet.length > 0) {
      let semVerbMatches = 0;
      for (const v of verbSet) {
        if (hasTermMatch(resumeLower, v)) semVerbMatches++;
      }
      const ratio = semVerbMatches / verbSet.length;
      semanticScoreRaw = Math.min(15, Math.max(4, Math.round(ratio * 12 + (aiSemanticBoost > 0 ? 3 : 2))));
    } else {
      // JD has few action verbs — score based on resume domain responsibilities & summary presence
      const resumeVerbs = resumeLower.match(semanticVerbPattern) || [];
      semanticScoreRaw = Math.min(15, Math.max(6, 7 + Math.min(6, new Set(resumeVerbs).size) + (aiSemanticBoost > 0 ? 2 : 0)));
    }
  } else {
    const hasSummaryContent = sectionLines.Summary.length >= 1 || totalWords >= 60;
    const resumeVerbsCount = new Set(resumeLower.match(semanticVerbPattern) || []).size;
    semanticScoreRaw = Math.min(15, Math.max(6, (hasSummaryContent ? 8 : 5) + Math.min(7, resumeVerbsCount)));
  }

  // ----------------------------------------------------
  // 4. PROJECT & DOMAIN INITIATIVES RELEVANCE (BASE MAX 10)
  // ----------------------------------------------------
  const projectAndAchievementCount = sectionLines.Projects.length + sectionLines.Achievements.length;
  let projectScoreRaw = 0;
  if (candidateContext === "Fresher/Student") {
    projectScoreRaw = Math.min(10, Math.max(5, projectAndAchievementCount * 2.5));
  } else if (projectAndAchievementCount > 0) {
    projectScoreRaw = Math.min(10, Math.max(5, 4 + projectAndAchievementCount * 2));
  } else if (sectionLines.Experience.length >= 3) {
    // Non-tech professionals showcase initiatives inside Experience rather than a Projects heading
    projectScoreRaw = Math.min(9, 4 + Math.floor(sectionLines.Experience.length / 2));
  } else {
    projectScoreRaw = hasStructuredEvidence ? 4 : 2;
  }

  // ----------------------------------------------------
  // 5. EDUCATION & CERTIFICATIONS (BASE MAX 5)
  // ----------------------------------------------------
  const hasDegree =
    /\b(b\.?tech|btech|b\.?e\.?|m\.?tech|mtech|b\.?sc|bsc|m\.?sc|msc|b\.?com|bcom|m\.?com|mcom|bba|mba|bca|mca|b\.?a\.?|m\.?a\.?|b\.?ed|m\.?ed|llb|llm|mbbs|bds|b\.?pharm|m\.?pharm|b\.?arch|pgdm|phd|bachelor|master|diploma|associate|degree)\b/i.test(
      resumeLower
    );
  const hasCert =
    /\b(certified|certificated|certification|license|licensed|cpa|cfa|ca|icai|acca|cma|rn|bsn|pmp|six sigma|coursera|udemy|chartered|fellow)\b/i.test(
      resumeLower
    );
  const educationScoreRaw = hasDegree ? 5 : hasCert ? 4 : sectionLines.Education.length > 0 ? 4 : 2;

  // ----------------------------------------------------
  // 6. ATS STRUCTURE & PARSABILITY (BASE MAX 10)
  // ----------------------------------------------------
  const structuralFlags: string[] = [];
  if (!/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(resumeText)) {
    structuralFlags.push("Missing email contact information.");
  }
  if (!/\b(20\d\d|19\d\d)\b/.test(resumeText)) {
    structuralFlags.push("Missing dates in experience or education.");
  }
  if (sectionLines.Skills.length === 0 && !hasTermMatch(resumeLower, "skills") && !hasTermMatch(resumeLower, "competencies")) {
    structuralFlags.push("Missing dedicated Skills / Core Competencies section.");
  }
  if (totalWords < 100) {
    structuralFlags.push("Resume text is very brief — expand experience bullets with concrete context.");
  }
  const structureScoreRaw = Math.max(2, 10 - structuralFlags.length * 2);

  // ----------------------------------------------------
  // 7. IMPACT & METRIC QUALITY (BASE MAX 10)
  // ----------------------------------------------------
  const metricRegex =
    /(?:^|[\s(])([$₹€£]\s?\d[\d.,]*(?:\s?(?:k|m|b|l|cr|lakhs?|crores?|million|billion))?|\d+(?:\.\d+)?\s?%|\d+(?:\.\d+)?x(?=\b|\s|$)|\d+(?:,\d{3})+(?:\+)?|\d+\+(?=\s|$)|\d+(?:\.\d+)?\s*(?:users|qps|ms|requests|reqs|clients|customers|patients|students|orders|accounts|contracts|deals|employees|hires|leads|impressions|subscribers|hrs|hours|days|weeks|months|years|lakhs?|crores?|k|m|gb|tb|arr|mrr|roi|roas|sla)\b)/gi;
  const metricMatches = resumeText.match(metricRegex) || [];

  const actionVerbRegex =
    /\b(spearheaded|architected|engineered|developed|built|deployed|automated|scaled|optimized|reduced|increased|delivered|led|managed|directed|launched|drove|grew|closed|negotiated|exceeded|generated|secured|acquired|retained|onboarded|recruited|trained|mentored|coached|instructed|taught|audited|reconciled|forecasted|streamlined|coordinated|procured|implemented|established|drafted|reviewed|advised|diagnosed|treated|administered|monitored|designed|analyzed|validated|pioneered|resolved|restructured|improved)\b/gi;
  const verbMatches = resumeText.match(actionVerbRegex) || [];

  const metricComponent = Math.min(5, metricMatches.length * 1.25);
  const verbComponent = Math.min(5, verbMatches.length * 1.0);
  const impactScoreRaw = Math.min(10, Math.round(metricComponent + verbComponent));

  // ----------------------------------------------------
  // Dynamic Industry Weight Scaling Mathematics
  // ----------------------------------------------------
  let skillsScore = Math.round((skillsScoreRaw / 30) * weights.skills);
  const experienceScore = Math.round((experienceScoreRaw / 20) * weights.experience);
  const semanticScore = Math.round((semanticScoreRaw / 15) * weights.semantic);
  const projectScore = Math.round((projectScoreRaw / 10) * weights.projects);
  const educationScore = Math.round((educationScoreRaw / 5) * weights.education);
  const structureScore = Math.round((structureScoreRaw / 10) * weights.structure);
  const impactScore = Math.round((impactScoreRaw / 10) * weights.impact);

  const rawCategorySum =
    skillsScore +
    experienceScore +
    semanticScore +
    projectScore +
    educationScore +
    structureScore +
    impactScore;

  // Keep category breakdown sum === finalScore strictly within 0..100
  if (rawCategorySum > 100) {
    skillsScore = Math.max(0, skillsScore - (rawCategorySum - 100));
  }

  const finalScore = Math.min(
    100,
    Math.max(
      0,
      skillsScore +
        experienceScore +
        semanticScore +
        projectScore +
        educationScore +
        structureScore +
        impactScore
    )
  );

  // Dynamic Score breakdown object matching Industry Profile
  const scoreBreakdown: ATSV2ScoreBreakdown = {
    skills: { score: skillsScore, max: weights.skills, label: "Skills Match" },
    experience: { score: experienceScore, max: weights.experience, label: "Experience Relevance" },
    semantic: { score: semanticScore, max: weights.semantic, label: "Semantic / Responsibilities" },
    projects: { score: projectScore, max: weights.projects, label: "Project & Domain Relevance" },
    education: { score: educationScore, max: weights.education, label: "Education & Certifications" },
    structure: { score: structureScore, max: weights.structure, label: "ATS Structure & Parsability" },
    impact: { score: impactScore, max: weights.impact, label: "Impact & Metric Quality" },
  };

  // Top Priority Fixes (Tailored to detected industry!)
  const priorityFixes: ATSV2PriorityFix[] = [];
  let rank = 1;

  if (missingMustHaves.length > 0) {
    priorityFixes.push({
      rank: rank++,
      title: `Demonstrate evidence for missing required skills: ${missingMustHaves.slice(0, 3).join(", ")}`,
      recommendation: `If you have experience with ${missingMustHaves[0]}, add specific bullet points in your Experience or Skills section showing where you applied it. Do not add skills you have not used.`,
      estimatedImpact: "HIGH",
      category: "skills",
    });
  }

  if (metricMatches.length < 3) {
    const example = METRIC_EXAMPLES_BY_INDUSTRY[industryKey] || METRIC_EXAMPLES_BY_INDUSTRY.general;
    priorityFixes.push({
      rank: rank++,
      title: "Add measurable outcome metrics to experience bullets",
      recommendation: `Quantify your achievements using ${example}.`,
      estimatedImpact: "HIGH",
      category: "impact",
    });
  }

  if (verbMatches.length < 3) {
    priorityFixes.push({
      rank: rank++,
      title: "Strengthen bullet openers with domain action verbs",
      recommendation:
        "Replace passive openers like 'Responsible for' or 'Worked on' with strong action verbs (e.g., Managed, Led, Streamlined, Delivered, Analyzed, Improved).",
      estimatedImpact: "MEDIUM",
      category: "impact",
    });
  }

  if (structuralFlags.length > 0) {
    priorityFixes.push({
      rank: rank++,
      title: "Fix ATS parsability and formatting issues",
      recommendation: structuralFlags[0],
      estimatedImpact: "MEDIUM",
      category: "structure",
    });
  }

  if (priorityFixes.length < 3 && missingPreferred.length > 0) {
    priorityFixes.push({
      rank: rank++,
      title: hasJD
        ? `Highlight preferred qualifications: ${missingPreferred.slice(0, 2).join(", ")}`
        : `Consider highlighting ${trimmedRole || profileConfig.name} keywords: ${missingPreferred.slice(0, 3).join(", ")}`,
      recommendation: `If you possess experience in ${missingPreferred[0]}, feature it clearly in your skills matrix or experience descriptions.`,
      estimatedImpact: "MEDIUM",
      category: "skills",
    });
  }

  // Confidence calculation
  const textLength = resumeText.trim().length;
  let confidence: "HIGH" | "MEDIUM" | "LOW" = "HIGH";
  let confidenceReason = "Sufficient resume text and structured requirements extracted.";

  if (textLength < 200) {
    confidence = "LOW";
    confidenceReason = "Resume text is too brief to extract complete evidence.";
  } else if (!hasJD) {
    confidence = "MEDIUM";
    confidenceReason = trimmedRole
      ? `Evaluated resume quality calibrated for ${trimmedRole} (${profileConfig.name}). Add a full job description for exact JD match.`
      : `No job description provided; evaluated overall resume quality under ${profileConfig.name}.`;
  }

  return {
    ats_score: finalScore,
    keyword_match_score: Math.round((skillsScoreRaw / 30) * 100),
    skills_match_score: Math.round((skillsScoreRaw / 30) * 100),
    readability_score: Math.round((structureScoreRaw / 10) * 100),
    format_score: Math.round((structureScoreRaw / 10) * 100),
    metric_density_score: Math.min(100, Math.round((metricComponent / 5) * 100)),
    verb_strength_score: Math.min(100, Math.round((verbComponent / 5) * 100)),
    seniority_match_score: Math.round((experienceScoreRaw / 20) * 100),
    structural_flags: structuralFlags,
    metric_density_feedback: `${metricMatches.length} metric indicators found.`,
    missing_keywords: missingMustHaves.concat(missingPreferred).slice(0, 8),
    missing_skills: missingMustHaves.slice(0, 5),
    weak_sections: structuralFlags,
    match_percentage: finalScore,
    summary_analysis: hasJD
      ? `ATS V2 evaluated resume against target role requirements (${profileConfig.name}). Breakdown: Skills (${skillsScore}/${weights.skills}), Experience (${experienceScore}/${weights.experience}), Impact (${impactScore}/${weights.impact}).`
      : `ATS V2 evaluated resume quality under ${profileConfig.name} (${finalScore}/100). Paste a target job description for exact JD keyword matching.`,

    // V2 Properties
    ats_version: "v2",
    analysis_type: hasJD ? "JOB_MATCH" : "RESUME_QUALITY",
    score_breakdown: scoreBreakdown,
    matched_must_haves: matchedMustHaves,
    missing_must_haves: missingMustHaves,
    matched_preferred: matchedPreferred,
    missing_preferred: missingPreferred,
    detailed_requirements: detailedRequirements,
    priority_fixes: priorityFixes.slice(0, 4),
    confidence,
    confidence_reason: confidenceReason,
    candidate_context: candidateContext,
    industry_profile: industryKey,
  };
}
