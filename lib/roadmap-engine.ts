import { detectDomainFromJD, DOMAIN_VOCABULARY, type DomainCategory } from "./domain-intelligence";

export type RoadmapFieldId =
  | DomainCategory
  | "Government/Public Sector"
  | "Media/Creative/Hospitality";

export interface RoadmapPhase {
  title: string;
  duration: string;
  skills_to_learn: string[];
  action_steps: string[];
}

export interface RoadmapDeliverable {
  title: string;
  description: string;
  tech_stack: string[];
  difficulty: string;
}

export interface RoadmapResult {
  timeline: string;
  learning_roadmap: RoadmapPhase[];
  projects: RoadmapDeliverable[];
  courses: string[];
  detected_field: RoadmapFieldId;
  deliverables_heading: string;
  tools_label: string;
  certifications: string[];
  weekly_rhythm: string;
  target_role_resolved: string;
  target_org_resolved: string;
  experience_level_resolved: string;
}

export interface RoadmapFieldPreset {
  id: RoadmapFieldId;
  label: string;
  shortLabel: string;
  sampleRole: string;
  sampleOrg: string;
  sampleSkills: string;
  defaultOrgLabel: string;
  deliverablesHeading: string;
  toolsLabel: string;
  certifications: string[];
  courses: string[];
  blueprintPhases: (role: string, org: string, level: string) => RoadmapPhase[];
  blueprintDeliverables: (role: string, org: string) => RoadmapDeliverable[];
}

export const ROADMAP_FIELD_PRESETS: RoadmapFieldPreset[] = [
  {
    id: "Software/IT",
    label: "Software Engineering & IT",
    shortLabel: "Software / IT",
    sampleRole: "Full Stack Engineer",
    sampleOrg: "Stripe, Atlassian, Razorpay",
    sampleSkills: "HTML, CSS, JavaScript, React",
    defaultOrgLabel: "Top Tech Product Companies",
    deliverablesHeading: "Recommended Engineering Projects",
    toolsLabel: "Core Tech Stack & Tools",
    certifications: ["AWS Solutions Architect / Developer Associate", "Kubernetes (CKAD) or Google Cloud Associate"],
    courses: ["System Design Interview & Distributed Architecture", "Full-Stack TypeScript & Production Testing", "Data Structures, Algorithms & Concurrency"],
    blueprintPhases: (role, org, level) => [
      {
        title: `Phase 1: Core Engineering & Problem Solving`,
        duration: "Months 1–2",
        skills_to_learn: ["Language Internals & Type Safety", "Data Structures & Algorithms", "SQL & Database Indexing", "Git & CI/CD Workflows"],
        action_steps: [
          `Audit job descriptions for ${role} at ${org} to map exact stack expectations`,
          "Solve 60+ medium/hard domain problems covering graphs, trees, hashing, and caching",
          "Write clean automated unit and integration tests for all core modules",
        ],
      },
      {
        title: `Phase 2: System Design, Scale & Security`,
        duration: "Months 3–4",
        skills_to_learn: ["Distributed Systems & Caching (Redis)", "API Rate Limiting & Auth", "Observability & Profiling", "Cloud Deployment"],
        action_steps: [
          `Design scalable architecture diagrams tailored for ${level} expectations`,
          "Benchmark latency, memory footprint, and query performance across real workloads",
          "Implement OWASP Top-10 security controls and structured error telemetry",
        ],
      },
      {
        title: `Phase 3: Portfolio Deployment & Interview Calibration`,
        duration: "Months 5–6",
        skills_to_learn: ["Live System Architecture Defense", "Code Review Communication", "STAR Behavioral Storytelling"],
        action_steps: [
          "Ship 2 production-deployed applications with README architecture diagrams & metrics",
          `Conduct weekly mock coding, LLD/HLD, and behavioral interviews modeled on ${org}`,
        ],
      },
    ],
    blueprintDeliverables: (role, org) => [
      {
        title: `Production-Grade ${role} Capstone Platform`,
        description: `End-to-end deployed system built for ${org}-bar scale with auth, caching, automated tests, and latency benchmarks.`,
        tech_stack: ["TypeScript", "PostgreSQL", "Redis", "Docker & CI/CD"],
        difficulty: "Advanced",
      },
      {
        title: "Observability & Automated Testing Suite",
        description: "Reusable service benchmark showing throughput, error rate telemetry, and regression test coverage.",
        tech_stack: ["REST/GraphQL", "Playwright/Jest", "Monitoring", "Cloud Deploy"],
        difficulty: "Intermediate",
      },
    ],
  },
  {
    id: "Data/Analytics",
    label: "Data Science, AI & Analytics",
    shortLabel: "Data / AI",
    sampleRole: "Data Analyst / ML Engineer",
    sampleOrg: "Flipkart, Swiggy, Databricks",
    sampleSkills: "Excel, SQL, Python, Power BI",
    defaultOrgLabel: "Data-Driven Enterprises",
    deliverablesHeading: "Data Case Studies & ML Builds",
    toolsLabel: "Analytics & ML Stack",
    certifications: ["Google Data Analytics / Power BI PL-300", "AWS Machine Learning Specialty or Databricks Associate"],
    courses: ["Advanced SQL & Analytical Modeling", "Applied Machine Learning & Evaluation", "Executive Data Storytelling & Experimentation (A/B Testing)"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Analytical Foundations & Advanced SQL",
        duration: "Months 1–2",
        skills_to_learn: ["Window Functions & Query Tuning", "Statistics & Hypothesis Testing", "Data Cleaning & Feature Pipelines"],
        action_steps: [
          "Master complex SQL joins, CTEs, cohorts, and retention funnel queries",
          `Map key business KPIs tracked by ${org} for ${role} (${level})`,
          "Build clean Python/pandas pipelines for messy real-world datasets",
        ],
      },
      {
        title: "Phase 2: Modeling, Experimentation & BI Dashboards",
        duration: "Months 3–4",
        skills_to_learn: ["A/B Experiment Design", "Predictive Modeling & Validation", "Power BI / Tableau Executive Dashboards"],
        action_steps: [
          "Design KPI trees linking product/operations metrics directly to revenue or cost impact",
          "Train, evaluate, and explain feature importance without data leakage",
        ],
      },
      {
        title: "Phase 3: Business Storytelling & Interview Readiness",
        duration: "Months 5–6",
        skills_to_learn: ["Case Study Framing", "Metric Trade-off Analysis", "Stakeholder Presentation"],
        action_steps: [
          "Publish 2–3 end-to-end notebooks + interactive BI dashboards with business ROI notes",
          "Practice SQL live coding + product sense / root-cause case interviews",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "Cohort Retention & Revenue Diagnostic Dashboard",
        description: `Interactive BI case study uncovering churn drivers and actionable uplift modeled on ${org} business workflows.`,
        tech_stack: ["SQL", "Python", "Power BI / Tableau", "A/B Testing"],
        difficulty: "Intermediate",
      },
      {
        title: "End-to-End Predictive Forecasting Pipeline",
        description: "Clean feature pipeline with cross-validation metrics, error analysis, and executive summary brief.",
        tech_stack: ["Scikit-Learn", "Pandas", "Statistical Validation", "Model Monitoring"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "Product Management",
    label: "Product Management & Strategy",
    shortLabel: "Product Mgmt",
    sampleRole: "Associate Product Manager",
    sampleOrg: "Razorpay, CRED, Google",
    sampleSkills: "Wireframing, SQL, User Research, PRDs",
    defaultOrgLabel: "Leading Product Organizations",
    deliverablesHeading: "Product Teardowns & PRDs",
    toolsLabel: "PM Frameworks & Analytics Tools",
    certifications: ["Pragmatic Institute / Product School PMC", "Google Analytics / Amplitude Product Analytics"],
    courses: ["Product Discovery, PRDs & North-Star Metrics", "Pricing, Monetization & Funnel Experimentation", "Technical Fluency for Product Managers"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: User Discovery & Product Sense",
        duration: "Months 1–2",
        skills_to_learn: ["Customer Interviewing & JTBD", "PRD Structuring", "North-Star & Guardrail Metrics"],
        action_steps: [
          `Deconstruct core product loops and monetization at ${org}`,
          "Write 2 comprehensive PRDs with user personas, edge cases, and success KPIs",
        ],
      },
      {
        title: "Phase 2: Analytics, Experimentation & Prioritization",
        duration: "Months 3–4",
        skills_to_learn: ["Funnel Cohort SQL / Amplitude", "RICE / ICE Prioritization", "API & System Trade-offs"],
        action_steps: [
          `Practice root-cause analysis (RCA) and A/B test sizing scenarios for ${level}`,
          "Collaborate cleanly with design and engineering mocks using Figma flows and release plans",
        ],
      },
      {
        title: "Phase 3: PM Case Loops & Executive Storytelling",
        duration: "Months 5–6",
        skills_to_learn: ["Product Design & Guesstimates", "GTM Launch Strategy", "Stakeholder Influence"],
        action_steps: [
          `Compile a concise portfolio deck for ${role} with 3 teardowns + 1 original 0-to-1 PRD`,
          "Run 10+ timed mock interviews (Product Sense, Execution, Analytics, Behavioral)",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: `${org} Feature Teardown & 90-Day Roadmap`,
        description: "Deep tear-down diagnosing a retention bottleneck, backed by PRD, wireframes, and KPI projection.",
        tech_stack: ["PRD Writing", "Figma Wireframes", "Funnel Analytics", "RICE Scoring"],
        difficulty: "Intermediate",
      },
      {
        title: "0-to-1 Monetization & GTM Strategy Case Study",
        description: "Full launch blueprint covering pricing tiers, unit economics, experiment plan, and risk mitigation.",
        tech_stack: ["Market Sizing", "Pricing Strategy", "SQL / Amplitude", "GTM Launch"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "Finance/Accounting",
    label: "Finance, CA, Banking & Audit",
    shortLabel: "Finance / CA",
    sampleRole: "Financial Analyst / Chartered Accountant",
    sampleOrg: "Deloitte, EY, Goldman Sachs, HDFC",
    sampleSkills: "Excel, Tally, GST, Financial Statements",
    defaultOrgLabel: "Big 4, Investment Banks & Corporates",
    deliverablesHeading: "Financial Models & Audit Case Studies",
    toolsLabel: "Finance Tools, Standards & Laws",
    certifications: ["Chartered Accountant (ICAI) / CPA / ACCA", "CFA Level I–III or NISM Research Analyst"],
    courses: ["3-Statement Financial Modeling & DCF Valuation", "IFRS / Ind AS, Direct Tax & GST Compliance", "FP&A Variance Analysis & Power Query Automation"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Accounting Standards, Tax & Analytical Rigor",
        duration: "Months 1–2",
        skills_to_learn: ["Ind AS / IFRS Reporting", "GST, TDS & Statutory Compliance", "Advanced Excel & Power Query"],
        action_steps: [
          `Benchmark core technical competencies for ${role} at ${org} (${level})`,
          "Automate trial-balance reconciliation and variance trackers without manual formula errors",
        ],
      },
      {
        title: "Phase 2: Financial Modeling, Valuation & Risk",
        duration: "Months 3–4",
        skills_to_learn: ["3-Statement Integrated Modeling", "DCF & Comparable Valuation", "Credit / Working Capital Ratios"],
        action_steps: [
          "Build dynamic sensitivity tables (WACC, terminal growth, EBITDA margins) on listed companies",
          "Draft concise audit risk memos or investment committee summary notes",
        ],
      },
      {
        title: "Phase 3: Regulatory Updates & Technical Interviews",
        duration: "Months 5–6",
        skills_to_learn: ["Mock Deal / Audit Case Defense", "Boardroom Financial Storytelling", "ERP Workflow Fluency (SAP/Tally)"],
        action_steps: [
          "Review recent fiscal budget amendments, SEBI/RBI/IFRS updates relevant to target teams",
          "Practice technical finance rounds, accounting adjustments, and STAR behavioral cases",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "Public Company 3-Statement Model & Equity Memo",
        description: `Integrated historical & 5-year forecast model with DCF valuation and sensitivity matrix benchmarked to ${org} quality.`,
        tech_stack: ["Advanced Excel", "DCF / Comps", "Ind AS / IFRS", "Power Query"],
        difficulty: "Advanced",
      },
      {
        title: "Internal Audit & Cost-Variance Diagnostic Report",
        description: "End-to-end reconciliation audit highlighting working-capital leakage and internal control remedies.",
        tech_stack: ["SAP / Tally ERP", "Ratio Analysis", "Tax & Audit Controls", "Executive Memo"],
        difficulty: "Intermediate",
      },
    ],
  },
  {
    id: "Healthcare/Medicine",
    label: "Healthcare, Medicine, Nursing & Pharma",
    shortLabel: "Healthcare",
    sampleRole: "Clinical Resident / Registered Nurse / Pharmacist",
    sampleOrg: "AIIMS, Apollo Hospitals, Mayo Clinic, Cipla",
    sampleSkills: "Patient Triage, Clinical Documentation, BLS/ACLS",
    defaultOrgLabel: "Leading Hospitals & Clinical Centers",
    deliverablesHeading: "Clinical Case Logs & Quality Audits",
    toolsLabel: "Clinical Protocols, Systems & Standards",
    certifications: ["BLS / ACLS / PALS Certification", "Medical Council / Nursing License Renewal & NABH/HIPAA Training"],
    courses: ["Evidence-Based Clinical Decision Making & Triage", "Pharmacology Safety, Antimicrobial Stewardship & EHR Workflows", "Patient Communication & Clinical Quality Improvement"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Core Clinical Protocols & Patient Safety",
        duration: "Months 1–2",
        skills_to_learn: ["Differential Triage & Red-Flag Recognition", "Infection Control & Sterile Protocols", "Accurate EHR / EMR Charting"],
        action_steps: [
          `Review clinical credentialing, licensing, and protocol standards for ${role} at ${org}`,
          "Complete updated BLS/ACLS certifications and medication-safety checklists",
        ],
      },
      {
        title: "Phase 2: Case Management & Specialty Depth",
        duration: "Months 3–4",
        skills_to_learn: [`${level} Diagnostic Reasoning`, "Multidisciplinary Rounds & Handoffs (SBAR)", "Clinical Audit & Outcome Tracking"],
        action_steps: [
          "Maintain structured, anonymized logbooks of complex patient presentations and care plans",
          "Lead or shadow a hospital quality improvement audit (readmission, turnaround time, or compliance)",
        ],
      },
      {
        title: "Phase 3: Licensing Exams & Clinical Board Preparation",
        duration: "Months 5–6",
        skills_to_learn: ["OSCE / Case Viva Readiness", "Empathetic Patient & Family Counseling", "Evidence-Based Literature Appraisal"],
        action_steps: [
          "Practice OSCE stations, emergency pharmacology drills, and ethical dilemma scenarios",
          "Prepare concise CV highlighting caseload volume, certifications, and quality metrics",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "Structured Clinical Case Log & Care Pathway Audit",
        description: `Anonymized multi-case review demonstrating triage accuracy, protocol adherence, and safety outcomes aligned with ${org}.`,
        tech_stack: ["SBAR Handoffs", "EHR Documentation", "NABH / JCI Quality", "Clinical Guidelines"],
        difficulty: "Intermediate",
      },
      {
        title: "Patient Safety & Turnaround Quality Improvement Study",
        description: "Baseline-to-post-intervention audit reducing medication errors or waiting-room triage delays.",
        tech_stack: ["PDCA Quality Cycle", "Infection Control", "Outcome Metrics", "CME Literature"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "Core Engineering",
    label: "Core Engineering (Civil / Mech / Elec / Arch)",
    shortLabel: "Core Engg",
    sampleRole: "Structural / Mechanical Design Engineer",
    sampleOrg: "L&T, Tata Projects, Siemens, Bosch",
    sampleSkills: "AutoCAD, SolidWorks, IS/ASME Codes, Site QC",
    defaultOrgLabel: "Infrastructure & Manufacturing Leaders",
    deliverablesHeading: "Design Calculations & Field Portfolio",
    toolsLabel: "CAD / CAE Tools & Engineering Codes",
    certifications: ["AutoCAD / SolidWorks CSWP or Revit BIM Certification", "PMP / Six Sigma Green Belt / Chartered Engineer (IEI / PE)"],
    courses: ["Applied Finite Element / Structural Design Calculations", "Engineering Standards (IS / ASME / IEEE / NEC) & QA/QC", "Project Estimation, BOQ & Primavera P6 Scheduling"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Engineering Codes, CAD & Calculation Accuracy",
        duration: "Months 1–2",
        skills_to_learn: ["2D/3D CAD & GD&T Drafting", "Industry Codes (IS / ASME / IEC / ASTM)", "Material Selection & Tolerance Analysis"],
        action_steps: [
          `Audit design standards and software stack used for ${role} at ${org}`,
          "Practice hand-verifying software outputs with first-principles load/thermal/circuit calculations",
        ],
      },
      {
        title: "Phase 2: Simulation, Site Execution & Cost Optimization",
        duration: "Months 3–4",
        skills_to_learn: [`${level} Design Validation (FEA / ETABS / MATLAB)`, "BOQ Estimation & Vendor Specs", "QA/QC Testing & Safety Compliance"],
        action_steps: [
          "Create complete manufacturing or construction drawing packages with tolerances and BOMs",
          "Quantify material wastage reduction, cycle-time savings, or structural safety margin improvements",
        ],
      },
      {
        title: "Phase 3: Technical Portfolio & Engineering Interviews",
        duration: "Months 5–6",
        skills_to_learn: ["Design Failure Mode Analysis (DFMEA)", "Cross-Disciplinary Site Coordination", "Technical Case Defense"],
        action_steps: [
          "Compile PDF portfolio of 2–3 signed CAD/CAE assemblies or site execution case studies",
          "Drill core engineering fundamentals, troubleshooting scenarios, and safety compliance questions",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "Full Technical Design Package & Validation Sheet",
        description: `Code-compliant engineering assembly/structure deliverable with CAD drawings, BOM/BOQ, and safety factor checks for ${org}.`,
        tech_stack: ["AutoCAD / SolidWorks", "ETABS / ANSYS", "IS / ASME Codes", "DFMEA"],
        difficulty: "Advanced",
      },
      {
        title: "Process & Material Wastage Optimization Audit",
        description: "Root-cause shop-floor or site study detailing defect reduction and cost savings methodology.",
        tech_stack: ["Lean Six Sigma", "Primavera / MS Project", "QA/QC Checklists", "Root-Cause Analysis"],
        difficulty: "Intermediate",
      },
    ],
  },
  {
    id: "Marketing/Growth",
    label: "Marketing, Brand, SEO & Performance Growth",
    shortLabel: "Marketing",
    sampleRole: "Growth Marketing Manager",
    sampleOrg: "Zomato, Nykaa, HubSpot, Ogilvy",
    sampleSkills: "SEO, Meta Ads, GA4, Content Strategy",
    defaultOrgLabel: "High-Growth Consumer & B2B Brands",
    deliverablesHeading: "Campaign Playbooks & Growth Audits",
    toolsLabel: "Marketing Channels & Analytics",
    certifications: ["Google Analytics 4 (GA4) & Google Ads Certification", "HubSpot Inbound / Content Marketing Certification"],
    courses: ["Full-Funnel Performance Marketing (CAC, LTV, ROAS)", "Technical SEO, AEO & High-Converting Copywriting", "CRM Lifecycle Retention & Attribution Modeling"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Audience Insights, Positioning & Channel Basics",
        duration: "Months 1–2",
        skills_to_learn: ["ICP & Buyer Persona Mapping", "Conversion Copywriting", "GA4 & UTM Attribution Setup"],
        action_steps: [
          `Audit ${org}'s current acquisition channels, brand tone, and landing-page conversion flow`,
          "Practice writing crisp hooks, email nurture sequences, and search-intent content briefs",
        ],
      },
      {
        title: "Phase 2: Paid Acquisition, SEO & Experimentation",
        duration: "Months 3–4",
        skills_to_learn: [`${level} Budget Pacing & ROAS Tuning`, "Creative A/B Testing", "Technical SEO & Landing CRO"],
        action_steps: [
          `Design a multi-channel acquisition funnel for ${role} optimizing CAC vs. payback period`,
          "Analyze cohort retention and lifecycle email/push automation trigger logic",
        ],
      },
      {
        title: "Phase 3: Portfolio Case Decks & Growth Interviews",
        duration: "Months 5–6",
        skills_to_learn: ["Executive Campaign Reporting", "GTM Launch Execution", "Growth Case Walkthroughs"],
        action_steps: [
          "Publish 2 documented campaign or SEO growth case studies with funnel math",
          "Rehearse channel-budget allocation cases and creative critique rounds",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: `${org} Full-Funnel Growth & CRO Audit Deck`,
        description: "Channel teardown auditing SEO gaps, ad creatives, landing-page friction, and projected CAC/ROAS uplift.",
        tech_stack: ["GA4", "Meta & Google Ads", "Technical SEO", "A/B CRO Testing"],
        difficulty: "Intermediate",
      },
      {
        title: "90-Day Product Launch & Lifecycle Retention Campaign",
        description: "Integrated GTM playbook across paid social, content distribution, and email lifecycle flows.",
        tech_stack: ["HubSpot / Klaviyo", "Positioning", "Copywriting", "Unit Economics"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "Sales/Business Development",
    label: "Sales, B2B Account Exec & Business Dev",
    shortLabel: "Sales / BD",
    sampleRole: "Enterprise Account Executive / SDR",
    sampleOrg: "Salesforce, Zoho, Freshworks, BrowserStack",
    sampleSkills: "Cold Outreach, Discovery Calls, CRM, Negotiation",
    defaultOrgLabel: "Top B2B & Enterprise Revenue Orgs",
    deliverablesHeading: "Sales Playbooks & Account Strategies",
    toolsLabel: "Sales Frameworks & CRM Stack",
    certifications: ["MEDDPICC / Challenger Sales Methodology", "Salesforce Administrator or HubSpot Sales Software Cert"],
    courses: ["Consultative Discovery & Pain-Led Selling (MEDDPICC)", "Executive Cold Outbound & Pipeline Hygiene", "Enterprise Contract Negotiation & Mutual Action Plans"],
    blueprintPhases: (role, org, _level) => [
      {
        title: "Phase 1: Territory Mapping & High-Reply Outbound",
        duration: "Months 1–2",
        skills_to_learn: ["ICP Account Research", "Multi-Channel Sequencing", "CRM Pipeline Hygiene"],
        action_steps: [
          `Research target buyer personas and deal cycles at ${org}`,
          "Craft 3 trigger-based outbound cadences (cold call script, email, LinkedIn voice/note)",
        ],
      },
      {
        title: "Phase 2: Discovery Mastery, Demo Value & MEDDPICC",
        duration: "Months 3–4",
        skills_to_learn: ["MEDDPICC / BANT Qualification", "ROI Business Case Building", "Objection Handling"],
        action_steps: [
          "Record and critique mock discovery calls focusing on open-ended business-pain questions",
          "Build mutual action plans (MAPs) linking solution impact to buyer KPIs",
        ],
      },
      {
        title: "Phase 3: Closing, Roleplay Drills & Quota Readiness",
        duration: "Months 5–6",
        skills_to_learn: ["Procurement & Pricing Negotiation", "Executive Champion Building", "Live Mock Cold Call & Demo"],
        action_steps: [
          `Prepare a 30-60-90 day territory plan tailored for ${role} at ${org}`,
          "Complete 10+ timed cold-call and objection-handling mock roleplays",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: `30-60-90 Day Territory & Pipeline Plan for ${org}`,
        description: "Target account list, outbound messaging matrix, qualification checklist, and quarterly quota math.",
        tech_stack: ["MEDDPICC", "Salesforce / HubSpot", "LinkedIn Sales Nav", "Outbound Cadences"],
        difficulty: "Intermediate",
      },
      {
        title: "Enterprise ROI Case & Mutual Action Plan Deck",
        description: "Recorded pitch deck + objection-handling matrix quantifying buyer payback and procurement milestones.",
        tech_stack: ["Discovery Scripts", "ROI Modeling", "Contract Negotiation", "Executive Pitch"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "HR/People",
    label: "Human Resources, Talent & People Ops",
    shortLabel: "HR / People",
    sampleRole: "HR Business Partner / Talent Acquisition Lead",
    sampleOrg: "Accenture, Flipkart, Unilever, Infosys",
    sampleSkills: "Full-Cycle Recruiting, Onboarding, HRIS, Labor Law",
    defaultOrgLabel: "People-First Enterprises",
    deliverablesHeading: "HR Policies & Talent Playbooks",
    toolsLabel: "HR Systems & Frameworks",
    certifications: ["SHRM-CP / SHRM-SCP or HRCI PHR", "LinkedIn Certified Professional Recruiter"],
    courses: ["Strategic Talent Acquisition & Structured Interviewing", "Compensation Benchmarking, HR Analytics & Retention", "Employment Compliance, POSH & Employee Relations"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Talent Acquisition & Compliance Foundations",
        duration: "Months 1–2",
        skills_to_learn: ["Boolean Sourcing & ATS Workflows", "Structured Competency Rubrics", "Labor & Workplace Compliance"],
        action_steps: [
          `Study employer branding and hiring bar standards for ${role} at ${org}`,
          "Design unbiased interview scorecards covering behavioral and role-specific competencies",
        ],
      },
      {
        title: "Phase 2: People Analytics, Compensation & Culture",
        duration: "Months 3–4",
        skills_to_learn: [`${level} Attrition & eNPS Analytics`, "Compensation Bands & Performance Cycles", "30-60-90 Onboarding"],
        action_steps: [
          "Analyze time-to-hire, offer-acceptance rate, and early-attrition root causes in HR dashboards",
          "Build clear manager coaching playbooks for feedback and PIP fairness",
        ],
      },
      {
        title: "Phase 3: HRBP Case Study & Stakeholder Leadership",
        duration: "Months 5–6",
        skills_to_learn: ["Org Design & Change Management", "Conflict Resolution Roleplay", "Leadership Advisory"],
        action_steps: [
          "Prepare 2 detailed People Ops case studies showing retention lift or hiring speed gains",
          "Practice HR scenario interviews on employee relations, diversity hiring, and restructuring",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "Structured Hiring Rubric & 90-Day Onboarding Blueprint",
        description: `Complete talent acquisition toolkit reducing time-to-hire and improving 6-month retention modeled on ${org}.`,
        tech_stack: ["Greenhouse / Darwinbox", "Competency Rubrics", "Onboarding SLA", "eNPS Tracking"],
        difficulty: "Intermediate",
      },
      {
        title: "Retention & Compensation Equity Diagnostic Case Study",
        description: "Data-backed HRBP proposal identifying attrition drivers with budgeted engagement interventions.",
        tech_stack: ["People Analytics", "Comp Benchmarking", "Labor Compliance", "Stakeholder Deck"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "Operations/Supply Chain",
    label: "Operations, Logistics & Supply Chain",
    shortLabel: "Operations",
    sampleRole: "Operations Manager / Supply Chain Analyst",
    sampleOrg: "Amazon, Delhivery, Maersk, DHL",
    sampleSkills: "Inventory Control, Six Sigma, SAP ERP, SLA Mgmt",
    defaultOrgLabel: "Global Logistics & Operations Leaders",
    deliverablesHeading: "Process Audits & SOP Blueprints",
    toolsLabel: "Operations Methodologies & ERP",
    certifications: ["Lean Six Sigma Green/Black Belt", "APICS CSCP / CPIM Supply Chain Certification"],
    courses: ["Demand Forecasting, Inventory Optimization & S&OP", "Lean Six Sigma Process Improvement & SLA Control", "Procurement Negotiation & ERP Supply Workflows"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Process Mapping, SLAs & Inventory Math",
        duration: "Months 1–2",
        skills_to_learn: ["Value-Stream Mapping", "Safety Stock & EOQ Modeling", "Vendor SLA Scorecards"],
        action_steps: [
          `Examine fulfillment speed and cost benchmarks for ${role} at ${org}`,
          "Practice diagnosing bottlenecks across warehouse throughput, transit time, and defect rates",
        ],
      },
      {
        title: "Phase 2: Lean Six Sigma & ERP Execution",
        duration: "Months 3–4",
        skills_to_learn: [`${level} DMAIC Problem Solving`, "SAP / Oracle Inventory Flows", "Logistics Unit Economics"],
        action_steps: [
          "Run a mock DMAIC root-cause investigation reducing turnaround time or cost per unit",
          "Draft clear Standard Operating Procedures (SOPs) and escalation matrices",
        ],
      },
      {
        title: "Phase 3: Case Simulations & Leadership Defense",
        duration: "Months 5–6",
        skills_to_learn: ["Peak-Season Capacity Planning", "Vendor Contract Renegotiation", "Executive Ops Metrics Review"],
        action_steps: [
          "Document 2 quantified efficiency case studies (SLA compliance %, cost reduction, inventory accuracy)",
          "Practice supply-chain disruption and operational trade-off interview cases",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "DMAIC Turnaround & Cost-Reduction Case Study",
        description: `End-to-end bottleneck analysis reducing cycle time and unit fulfillment cost scaled to ${org} benchmarks.`,
        tech_stack: ["Lean Six Sigma", "SAP / WMS", "Excel Forecasting", "SLA Dashboards"],
        difficulty: "Intermediate",
      },
      {
        title: "SOP & Multi-Vendor Resilience Playbook",
        description: "Comprehensive risk mitigation and quarterly S&OP capacity plan for peak demand surges.",
        tech_stack: ["S&OP Planning", "Vendor Scorecards", "EOQ / Safety Stock", "Quality Audits"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "Design/UX",
    label: "UI/UX Design, Product Design & Research",
    shortLabel: "Design / UX",
    sampleRole: "Product Designer (UI/UX)",
    sampleOrg: "Figma, Swiggy, Airbnb, Adobe",
    sampleSkills: "Figma, Wireframing, Design Systems, Usability Testing",
    defaultOrgLabel: "Design-Led Product Companies",
    deliverablesHeading: "UX Case Studies & Design Systems",
    toolsLabel: "Design & Research Stack",
    certifications: ["Google UX Design Professional Certificate", "Nielsen Norman Group (NN/g) UX Certification"],
    courses: ["UX Research, Information Architecture & Usability Testing", "Scalable Figma Design Systems & Auto-Layout Tokens", "WCAG Accessibility & Micro-Interaction Prototyping"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Human-Centered Research & IA",
        duration: "Months 1–2",
        skills_to_learn: ["Usability Testing & User Flows", "Wireframing & Visual Hierarchy", "WCAG Contrast & Accessibility"],
        action_steps: [
          `Critique core onboarding and checkout flows of top products at ${org}`,
          "Practice framing design problems around measurable user friction before opening Figma",
        ],
      },
      {
        title: "Phase 2: Design Systems & Interactive Prototyping",
        duration: "Months 3–4",
        skills_to_learn: [`${level} Design Tokens & Variants`, "Responsive Mobile/Desktop Systems", "Developer Handoff Specs"],
        action_steps: [
          "Build a multi-brand tokenized Figma component library with light/dark states",
          "Run 5 moderated user tests on interactive prototypes and document iteration impact",
        ],
      },
      {
        title: "Phase 3: Storytelling Portfolio & Design Critiques",
        duration: "Months 5–6",
        skills_to_learn: ["Portfolio Case Narrative", "Whiteboard Design Challenges", "App Critique Presentation"],
        action_steps: [
          `Publish 2–3 crisp case studies tailored for ${role} showing before/after UX metrics`,
          "Practice live app critiques and 45-minute whiteboard design challenges",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "End-to-End Mobile + Web UX Redesign Case Study",
        description: `Research-backed redesign tackling drop-off points with usability test findings aligned to ${org} craft bar.`,
        tech_stack: ["Figma", "User Testing", "Prototyping", "WCAG Accessibility"],
        difficulty: "Intermediate",
      },
      {
        title: "Tokenized Multi-Theme UI Design System",
        description: "Production component library with responsive breakpoints, documentation, and dev handoff specs.",
        tech_stack: ["Design Tokens", "Figma Variants", "Auto-Layout", "Component Docs"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "Legal",
    label: "Legal, Corporate Counsel & Compliance",
    shortLabel: "Legal",
    sampleRole: "Corporate Counsel / Legal Associate",
    sampleOrg: "Cyril Amarchand Mangaldas, Khaitan & Co, LPOs",
    sampleSkills: "Contract Drafting, Due Diligence, GDPR/DPDP, Legal Research",
    defaultOrgLabel: "Tier-1 Law Firms & In-House Legal Teams",
    deliverablesHeading: "Legal Briefs, Contracts & Compliance Audits",
    toolsLabel: "Legal Domains & Regulatory Frameworks",
    certifications: ["Bar Council Enrollment / AIBE / Juris Doctor Bar", "CIPP (IAPP Data Privacy) or Company Secretary (ICSI)"],
    courses: ["Commercial Contract Drafting, Indemnity & Redlining Mastery", "Corporate M&A Due Diligence & Regulatory Governance", "Data Privacy Law (DPDP / GDPR) & Dispute Strategy"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Precision Drafting & Statutory Mastery",
        duration: "Months 1–2",
        skills_to_learn: ["MSA / SaaS / NDA Clause Redlining", "Case-Law & Regulatory Research", "Liability & Indemnity Structuring"],
        action_steps: [
          `Examine practice areas and client sectors handled by ${role} teams at ${org}`,
          "Practice spotting high-risk termination, IP ownership, and limitation-of-liability clauses",
        ],
      },
      {
        title: "Phase 2: Transactions, Privacy & Compliance Governance",
        duration: "Months 3–4",
        skills_to_learn: [`${level} Commercial Negotiation`, "DPDP / GDPR / SEBI Compliance Audits", "Legal Ops & Risk Memos"],
        action_steps: [
          "Draft mock due-diligence summary matrices highlighting red/amber regulatory flags",
          "Write concise executive risk advisories translating legalese for business stakeholders",
        ],
      },
      {
        title: "Phase 3: Moot / Deal Walkthroughs & Panel Interviews",
        duration: "Months 5–6",
        skills_to_learn: ["Live Contract Markup Defense", "Precedent Analysis Under Pressure", "Client Counseling Clarity"],
        action_steps: [
          "Prepare a redacted writing sample dossier (2 contract redlines + 1 statutory opinion memo)",
          "Practice case-law reasoning and commercial negotiation scenarios",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "Commercial SaaS / Vendor Agreement Playbook",
        description: `Annotated contract template with fallback clauses and risk-tier guidelines up to ${org} commercial standards.`,
        tech_stack: ["Contract Redlining", "IP & Indemnity", "DPDP / GDPR", "Negotiation Matrix"],
        difficulty: "Intermediate",
      },
      {
        title: "Regulatory Due Diligence & Compliance Audit Memo",
        description: "Executive legal briefing reviewing statutory filings, licensing gaps, and remediation timelines.",
        tech_stack: ["Corporate Law", "Due Diligence", "Statutory Compliance", "Risk Advisory"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "Consulting",
    label: "Management Consulting & Business Strategy",
    shortLabel: "Consulting",
    sampleRole: "Management Consultant / Business Analyst",
    sampleOrg: "McKinsey, BCG, Bain, Accenture Strategy",
    sampleSkills: "Market Sizing, Excel Modeling, PowerPoint, Strategy",
    defaultOrgLabel: "MBB & Global Advisory Firms",
    deliverablesHeading: "Strategy Casebooks & Client Decks",
    toolsLabel: "Consulting Frameworks & Analysis",
    certifications: ["CFA / FRM or Certified Management Consultant", "Power BI / Advanced Financial Modeling Credential"],
    courses: ["MECE Problem Structuring & Case Interview Mastery", "Market Entry, Pricing & Profitability Diagnostics", "Pyramid Principle Executive Slide Storytelling"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Structured Thinking & Quantitative Rigor",
        duration: "Months 1–2",
        skills_to_learn: ["MECE Issue Trees", "Mental Math & Market Sizing", "Unit Economics & P&L Levers"],
        action_steps: [
          `Research core practice verticals and recent client insights from ${org}`,
          "Drill daily guesstimates and fast percentage/breakeven calculations",
        ],
      },
      {
        title: "Phase 2: Executive Slide Design & Synthesis",
        duration: "Months 3–4",
        skills_to_learn: [`${level} Pyramid Principle Writing`, "Commercial Due Diligence Analysis", "Stakeholder Workshop Design"],
        action_steps: [
          `Build 2 McKinsey-style action-titled strategy decks targeting ${role} expectations`,
          "Practice synthesizing 30 pages of data into 3 crisp, quantified executive recommendations",
        ],
      },
      {
        title: "Phase 3: Live Case Loops & Fit Stories",
        duration: "Months 5–6",
        skills_to_learn: ["Profitability, M&A & Pricing Cases", "PEI / Leadership Storytelling", "Partner-Level Poise"],
        action_steps: [
          "Complete 25+ timed mock case interviews with written post-mortems on structuring gaps",
          "Polish 4 impactful personal leadership stories highlighting quantified client/team change",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "Industry Profitability & Growth Turnaround Deck",
        description: `12-slide Pyramid-Principle strategy report diagnosing margin leakage with quantified ROI options modeled on ${org}.`,
        tech_stack: ["MECE Frameworks", "Market Sizing", "Excel P&L Model", "Executive Slides"],
        difficulty: "Advanced",
      },
      {
        title: "New Market Entry & Competitive Benchmark Study",
        description: "Structured evaluation sizing TAM/SAM/SOM, regulatory hurdles, and 18-month GTM sequence.",
        tech_stack: ["Competitive Intelligence", "TAM/SAM Sizing", "Unit Economics", "GTM Roadmap"],
        difficulty: "Intermediate",
      },
    ],
  },
  {
    id: "Education/Teaching",
    label: "Education, Teaching, Coaching & EdTech",
    shortLabel: "Education",
    sampleRole: "PGT Educator / Instructional Designer",
    sampleOrg: "Kendriya Vidyalaya, IB World Schools, Khan Academy",
    sampleSkills: "Curriculum Design, Lesson Planning, Assessments, Pedagogy",
    defaultOrgLabel: "Leading Schools, Universities & EdTech",
    deliverablesHeading: "Lesson Plans & Curriculum Portfolios",
    toolsLabel: "Pedagogy Methods & Teaching Tech",
    certifications: ["B.Ed / M.Ed & CTET / State TET / NET", "Google Certified Educator / IB Teaching Workshop Cert"],
    courses: ["Outcome-Based Curriculum Design (Bloom's Taxonomy)", "Formative Assessment, Differentiated Instruction & EdTech", "Classroom Engagement & Parent/Stakeholder Communication"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Curriculum Standards & Modern Pedagogy",
        duration: "Months 1–2",
        skills_to_learn: ["Bloom's Taxonomy Lesson Design", "Formative Rubrics", "Classroom Management"],
        action_steps: [
          `Align syllabus mastery and credentials required for ${role} at ${org}`,
          "Create structured 45-minute lesson plans pairing concept hooks with active student practice",
        ],
      },
      {
        title: "Phase 2: EdTech Integration & Inclusive Assessment",
        duration: "Months 3–4",
        skills_to_learn: [`${level} Differentiated Instruction`, "LMS & Interactive Quiz Tools", "Learning Outcome Tracking"],
        action_steps: [
          "Develop diagnostic pre/post assessments to track cohort mastery gains numerically",
          "Build visual explainer aids and remediation modules for diverse learning speeds",
        ],
      },
      {
        title: "Phase 3: Demo Lecture Mastery & Teaching Portfolio",
        duration: "Months 5–6",
        skills_to_learn: ["Live Demo Class Delivery", "Clear Concept Scaffolding", "Academic Committee Interviewing"],
        action_steps: [
          "Record and critique 3 mock demo lessons showing pacing, boardwork/slides, and questioning",
          "Compile portfolio with unit plans, rubric samples, and student outcome metrics",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: "Outcome-Based Unit Curriculum & Assessment Pack",
        description: `Complete 4-week teaching unit with pacing guide, differentiated worksheets, and mastery rubrics aligned to ${org}.`,
        tech_stack: ["Bloom's Taxonomy", "Formative Rubrics", "Google Classroom / LMS", "Visual Aids"],
        difficulty: "Intermediate",
      },
      {
        title: "15-Minute Recorded Demo Lecture & Engagement Plan",
        description: "Polished live teaching demonstration showing clear concept breakdown and active comprehension checks.",
        tech_stack: ["Active Pedagogy", "Interactive Quizzes", "Remediation Loops", "Student Metrics"],
        difficulty: "Intermediate",
      },
    ],
  },
  {
    id: "Government/Public Sector",
    label: "Government, Civil Services & Public Policy",
    shortLabel: "Govt / Exams",
    sampleRole: "Civil Services / Regulatory Officer / Policy Analyst",
    sampleOrg: "UPSC CSE, SSC CGL, RBI Grade B, State PSC",
    sampleSkills: "General Studies, Essay Writing, Quantitative Aptitude, Policy",
    defaultOrgLabel: "Public Service & Regulatory Bodies",
    deliverablesHeading: "Exam Mock Milestones & Policy Briefs",
    toolsLabel: "Core Subjects & Exam Strategy",
    certifications: ["Target Competitive Exam Prelim + Mains Clearance", "Public Policy / Administrative Law Certificate"],
    courses: ["Polity, Economy, Governance & Current Affairs Synthesis", "Structured Mains Answer Writing & Policy Essay Framing", "Quantitative Aptitude, Reasoning & Interview Board Prep"],
    blueprintPhases: (role, org, _level) => [
      {
        title: "Phase 1: Syllabus Mapping & Foundation NCERT/Core Texts",
        duration: "Months 1–3",
        skills_to_learn: ["Core Static Syllabus Mastery", "Daily Current Affairs Notes", "Quantitative & Comprehension Speed"],
        action_steps: [
          `Break down the complete syllabus and past 5 years of papers for ${role} (${org})`,
          "Build concise, revisable digital/physical notes keyed strictly to official exam topics",
        ],
      },
      {
        title: "Phase 2: Timed Mock Series & Answer-Writing Practice",
        duration: "Months 4–6",
        skills_to_learn: ["Objective Negative-Marking Control", "150–250 Word Structured Answers", "Data & Committee Citations"],
        action_steps: [
          "Attempt weekly full-length Prelims/Tier-1 tests with error logs tracking weak topics",
          "Write daily structured Mains answers / policy briefs integrating diagrams and constitutional articles",
        ],
      },
      {
        title: "Phase 3: Full Revision Cycles & Personality Board Prep",
        duration: "Months 7–9",
        skills_to_learn: ["3x Rapid Revision Loops", "DAF / Bio-Data Opinion Framing", "Balanced Administrative Ethics"],
        action_steps: [
          "Complete 3 timed revision passes of error notebooks and static high-yield chapters",
          "Run mock interview boards defending ethical dilemmas, policy trade-offs, and regional issues",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: `${org} High-Yield Revision Compendium & Error Log`,
        description: "Consolidated revision binder covering static core topics, past-year question patterns, and accuracy metrics.",
        tech_stack: ["Past-Year Analysis", "Spaced Revision", "Current Affairs Matrix", "Accuracy Log"],
        difficulty: "Intermediate",
      },
      {
        title: "Public Policy Brief & Timed Answer-Writing Dossier",
        description: "20+ evaluated structured answers and policy memos incorporating socioeconomic data and balanced governance views.",
        tech_stack: ["Answer Structure", "Economic Survey Data", "Ethics Case Studies", "Mock Boards"],
        difficulty: "Advanced",
      },
    ],
  },
  {
    id: "Media/Creative/Hospitality",
    label: "Media, Culinary, Aviation & General Careers",
    shortLabel: "Creative / Service",
    sampleRole: "Content Producer / Hotel Operations Lead",
    sampleOrg: "Taj Hotels, Netflix Studios, Emirates, Vogue",
    sampleSkills: "Storytelling, Guest Experience, Production Ops, Scheduling",
    defaultOrgLabel: "Leading Global Brands & Studios",
    deliverablesHeading: "Showreels, Portfolios & Service Playbooks",
    toolsLabel: "Craft Skills & Industry Standards",
    certifications: ["Industry Safety / Food Safety (HACCP) / Aviation License", "Portfolio / Production Management Accreditation"],
    courses: ["Creative / Service Excellence & Client Experience Design", "Budgeting, Scheduling & Team Coordination", "Personal Branding & Portfolio Presentation"],
    blueprintPhases: (role, org, level) => [
      {
        title: "Phase 1: Core Craft, Service Standards & Industry Fluency",
        duration: "Months 1–2",
        skills_to_learn: [`${role} Fundamentals`, "Safety & Quality Standards", "Client & Audience Empathy"],
        action_steps: [
          `Study service/craft benchmarks and portfolio criteria expected at ${org}`,
          "Document measurable quality, guest satisfaction, or engagement metrics in your work",
        ],
      },
      {
        title: "Phase 2: Applied Production & Operations Leadership",
        duration: "Months 3–4",
        skills_to_learn: [`${level} Workflow Execution`, "Cross-Team Coordination", "Problem Resolution Under Pressure"],
        action_steps: [
          "Complete 2 real-world deliverables demonstrating end-to-end execution under realistic timelines",
          "Solicit critique from senior practitioners and refine presentation quality",
        ],
      },
      {
        title: "Phase 3: Portfolio Showcase & Interview Trials",
        duration: "Months 5–6",
        skills_to_learn: ["Visual / Practical Showreel Polish", "Situational Judgment Scenarios", "STAR Experience Stories"],
        action_steps: [
          "Package top 2–3 pieces in a clean sharable portfolio or practical case deck",
          "Practice practical trade tests, situational judgment questions, and behavioral rounds",
        ],
      },
    ],
    blueprintDeliverables: (_role, org) => [
      {
        title: `${org}-Ready Practical Portfolio & Execution Reel`,
        description: "Curated showcase detailing challenge, creative/service execution process, and verified audience/guest feedback.",
        tech_stack: ["End-to-End Execution", "Quality Standards", "Client Experience", "Visual Presentation"],
        difficulty: "Intermediate",
      },
      {
        title: "Service Excellence & Workflow Optimization Case",
        description: "Real-world operating checklist or production schedule boosting turnaround efficiency and satisfaction scores.",
        tech_stack: ["SOP Scheduling", "Resource Budgeting", "Stakeholder Comms", "KPI Tracking"],
        difficulty: "Intermediate",
      },
    ],
  },
];

export const GENERAL_FALLBACK_PRESET: RoadmapFieldPreset = {
  id: "General/Other",
  label: "All Other Professions & Custom Roles",
  shortLabel: "Custom / Other",
  sampleRole: "Operations Coordinator / Program Specialist",
  sampleOrg: "Leading Organizations in Your Field",
  sampleSkills: "Project Planning, Communication, Domain Tools",
  defaultOrgLabel: "Top Employers in Your Field",
  deliverablesHeading: "Practical Case Studies & Deliverables",
  toolsLabel: "Core Competencies & Tools",
  certifications: ["Recognized Domain License / Professional Credential", "Project & Stakeholder Communication Certification"],
  courses: ["Core Role Mastery & Practical Workflow Execution", "Quantitative Impact Measurement & Reporting", "Structured Problem Solving & Career Communication"],
  blueprintPhases: (role, org, level) => [
    {
      title: `Phase 1: Core Foundations & Industry Standards`,
      duration: "Months 1–2",
      skills_to_learn: [`${role} Core Competencies`, "Industry Workflows & Documentation", "Quantitative Impact Tracking"],
      action_steps: [
        `Audit 10+ recent job descriptions for ${role} at ${org} (${level}) to list recurring requirements`,
        "Identify and close the top 3 tool/credential gaps appearing across target roles",
      ],
    },
    {
      title: `Phase 2: Applied Execution & Credential Building`,
      duration: "Months 3–4",
      skills_to_learn: ["End-to-End Case Execution", "Cross-Functional Stakeholder Alignment", "Process Quality & Efficiency"],
      action_steps: [
        `Complete 2 realistic ${role} deliverables demonstrating problem framing and measurable KPI gains`,
        "Document before-and-after metrics cleanly using action verbs and concrete numbers",
      ],
    },
    {
      title: `Phase 3: Portfolio Showcase & Interview Readiness`,
      duration: "Months 5–6",
      skills_to_learn: ["STAR Behavioral Storytelling", "Domain Scenario Judgment", "Salary & Offer Readiness"],
      action_steps: [
        `Align your resume and portfolio directly to ${org}'s hiring priorities`,
        `Practice structured behavioral, situational, and role-specific rounds for ${role}`,
      ],
    },
  ],
  blueprintDeliverables: (role, org) => [
    {
      title: `${role} End-to-End Practical Case Study`,
      description: `Structured deliverable solving a real operational or domain challenge for ${org} with measurable outcomes.`,
      tech_stack: [role, "Domain Standards", "KPI Measurement", "Executive Summary"],
      difficulty: "Intermediate",
    },
    {
      title: "Workflow Improvement & Audit Playbook",
      description: "Step-by-step SOP and impact benchmark showing efficiency gains, quality checks, and risk controls.",
      tech_stack: ["Process Mapping", "Quality Assurance", "Stakeholder Reporting", "Time Management"],
      difficulty: "Intermediate",
    },
  ],
};

export function getPresetByFieldId(fieldId?: string | null): RoadmapFieldPreset {
  if (!fieldId) return GENERAL_FALLBACK_PRESET;
  const found = ROADMAP_FIELD_PRESETS.find((p) => p.id === fieldId);
  return found || GENERAL_FALLBACK_PRESET;
}

/**
 * Classifies any role/skills/field selection into a concrete RoadmapFieldId across Tech, Medical,
 * Core Engineering, Finance/CA, Law, Teaching, Government Exams, Creative/Hospitality, Sales, HR, Ops, etc.
 */
export function detectRoadmapField(
  targetRole: string,
  currentSkills: string = "",
  explicitField?: string | null,
  goalFocus: string = ""
): RoadmapFieldId {
  if (explicitField && explicitField !== "auto") {
    const valid = [...ROADMAP_FIELD_PRESETS, GENERAL_FALLBACK_PRESET].find((p) => p.id === explicitField);
    if (valid) return valid.id;
  }

  const combined = `${targetRole} ${currentSkills} ${goalFocus}`.toLowerCase();

  // Check Public Sector / Competitive Government Exams first
  if (
    /\b(upsc|ias|ips|ifs|irs|ssc|cgl|chsl|rbi grade|nabard|sebi grade|state psc|pcs|judiciary|nda|cds|agniveer|bank po|ibps|sbi po|railways|rrb|civil serv|public policy|policy analyst|government officer)\b/i.test(
      combined
    )
  ) {
    return "Government/Public Sector";
  }

  // Check Media, Journalism, Culinary, Aviation, Hospitality, Sports, Trades
  if (
    /\b(chef|culinary|hospitality|hotel management|front office|f&b|flight attendant|cabin crew|pilot|aviation|journalist|editor|filmmaker|videographer|photographer|animator|content creator|fashion|interior designer|event manager|fitness trainer)\b/i.test(
      combined
    )
  ) {
    return "Media/Creative/Hospitality";
  }

  // Expanded Healthcare / Pharma / Allied Health check (catches Dentist, Physio, Vet, Biotech, Lab Tech)
  if (
    /\b(doctor|surgeon|cardiologist|pediatrician|dermatologist|dentist|bds|mds|mbbs|md|nurse|nursing|gnm|anm|bsc nursing|physiotherapist|pharmacist|b\.pharm|m\.pharm|clinical research|clinical trial|pathology|radiolog|paramedic|optometrist|ayurveda|bams|bhms|veterinary|medical)\b/i.test(
      combined
    )
  ) {
    return "Healthcare/Medicine";
  }

  // Expanded Legal, Company Secretary & Corporate Governance check (before general management/finance checks)
  if (
    /\b(lawyer|advocate|attorney|counsel|solicitor|paralegal|company secretary|corporate governance|roc filings|legal|judiciary|ll\.?b|ll\.?m|litigation|arbitration|contract drafting)\b/i.test(
      combined
    )
  ) {
    return "Legal";
  }

  // Expanded Core Engineering check (Chemical, Aerospace, Mechanical, Civil, Electrical, Marine, Manufacturing, Architecture)
  if (
    /\b(civil engineer|mechanical engineer|electrical engineer|electronics engineer|chemical engineer|aerospace engineer|industrial engineer|biomedical engineer|petroleum engineer|marine engineer|automotive engineer|automobile engineer|manufacturing engineer|production engineer|metallurg|structural engineer|site engineer|site supervisor|cad|solidworks|catia|ansys|etabs|staad|revit|hvac|plc|scada|vlsi|embedded systems|architect|quantity surveyor|mechatronics|robotics engineer)\b/i.test(
      combined
    )
  ) {
    return "Core Engineering";
  }

  // Expanded HR / People check before Finance catches "payroll" in HR roles
  if (
    /\b(hr|human resource|human resources|talent acquisition|recruiter|recruiting|people ops|people operations|employee relations|hrbp|hr executive|hr manager)\b/i.test(
      combined
    )
  ) {
    return "HR/People";
  }

  // Expanded Education & Academic Research check
  if (
    /\b(teacher|tgt|pgt|prt|professor|assistant professor|lecturer|tutor|principal|educator|ctet|net jrf|curriculum|instructional designer|academic counselor|phd researcher)\b/i.test(
      combined
    )
  ) {
    return "Education/Teaching";
  }

  // Delegate remaining corporate/business/tech domains to domain-intelligence.ts
  return detectDomainFromJD(combined, targetRole);
}

export function buildRoadmapPromptContext(
  field: RoadmapFieldId,
  targetRole: string,
  targetOrg: string,
  experienceLevel: string,
  goalFocus: string,
  weeklyHours: string
): string {
  const domainKey: DomainCategory =
    field === "Government/Public Sector" || field === "Media/Creative/Hospitality"
      ? "General/Other"
      : field;
  const vocab = DOMAIN_VOCABULARY[domainKey] || DOMAIN_VOCABULARY["General/Other"];
  const preset = getPresetByFieldId(field);

  const isPureTech = field === "Software/IT" || field === "Data/Analytics";

  return `
DETECTED CAREER FIELD: "${field}"
EXPERIENCE LEVEL: ${experienceLevel}
CAREER GOAL FOCUS: ${goalFocus}
WEEKLY TIME BUDGET: ${weeklyHours}
RECOMMENDED DELIVERABLES LABEL FOR THIS FIELD: "${preset.deliverablesHeading}"
SUGGESTED DOMAIN VERBS: ${vocab.strongVerbs.join(", ")}
SUGGESTED OUTCOME METRICS: ${vocab.sampleMetricTypes.join("; ")}
AUTH RULES FOR THIS FIELD:
- Generate 3 or 4 concrete, sequential phases tailored specifically to "${targetRole}" aiming for "${targetOrg}" at ${experienceLevel} (${weeklyHours}/week).
- Adjust timeline realistically based on weekly hours and level (e.g. "4–6 Months" or "6–9 Months").
- Tailor "projects" to represent authentic "${preset.deliverablesHeading}" in the "${field}" profession (2 to 3 items). Use "tech_stack" to list the real domain tools, regulations, clinical/engineering codes, software, or frameworks used in this field.
- Include "certifications" (2 to 4 real industry credentials, licenses, or exams relevant to ${field}) and "courses" (3 to 5 practical courses/syllabi).
- Include "weekly_rhythm" (a concise 1-sentence weekly study/practice breakdown matching ${weeklyHours}/week).
${
  isPureTech
    ? "- Include authentic engineering/data tools, architecture patterns, and measurable performance benchmarks."
    : `- CRITICAL: This is a "${field}" career, NOT software development. Do NOT suggest coding microservices, Docker, Kubernetes, React, GitHub repos, or LeetCode unless the user's current skills explicitly ask for programming.`
}`;
}

function asStringArray(val: unknown, fallback: string[], maxLen = 8): string[] {
  if (!Array.isArray(val)) return fallback;
  const cleaned = val
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((s) => s.length > 0)
    .slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function normalizeRoadmapResponse(
  raw: any,
  ctx: {
    field: RoadmapFieldId;
    targetRole: string;
    targetOrg: string;
    experienceLevel: string;
    weeklyHours: string;
  }
): RoadmapResult {
  const preset = getPresetByFieldId(ctx.field);
  const roleLabel = ctx.targetRole.trim() || preset.sampleRole;
  const orgLabel = ctx.targetOrg.trim() || preset.defaultOrgLabel;

  const fallbackPhases = preset.blueprintPhases(roleLabel, orgLabel, ctx.experienceLevel);
  const fallbackDeliverables = preset.blueprintDeliverables(roleLabel, orgLabel);

  const rawPhases = Array.isArray(raw?.learning_roadmap) ? raw.learning_roadmap : [];
  const normalizedPhases: RoadmapPhase[] = rawPhases
    .map((p: any, idx: number) => {
      const fb = fallbackPhases[idx % fallbackPhases.length];
      if (!p || typeof p !== "object") return fb;
      return {
        title: typeof p.title === "string" && p.title.trim() ? p.title.trim() : fb.title,
        duration: typeof p.duration === "string" && p.duration.trim() ? p.duration.trim() : fb.duration,
        skills_to_learn: asStringArray(p.skills_to_learn, fb.skills_to_learn, 7),
        action_steps: asStringArray(p.action_steps, fb.action_steps, 6),
      };
    })
    .slice(0, 5);

  const rawProjects = Array.isArray(raw?.projects) ? raw.projects : [];
  const normalizedProjects: RoadmapDeliverable[] = rawProjects
    .map((proj: any, idx: number) => {
      const fb = fallbackDeliverables[idx % fallbackDeliverables.length];
      if (!proj || typeof proj !== "object") return fb;
      return {
        title: typeof proj.title === "string" && proj.title.trim() ? proj.title.trim() : fb.title,
        description:
          typeof proj.description === "string" && proj.description.trim()
            ? proj.description.trim()
            : fb.description,
        tech_stack: asStringArray(proj.tech_stack || proj.tools, fb.tech_stack, 6),
        difficulty:
          typeof proj.difficulty === "string" && proj.difficulty.trim()
            ? proj.difficulty.trim()
            : fb.difficulty,
      };
    })
    .slice(0, 4);

  return {
    timeline:
      typeof raw?.timeline === "string" && raw.timeline.trim()
        ? raw.timeline.trim()
        : ctx.experienceLevel.toLowerCase().includes("senior")
        ? "3–4 Months"
        : "5–6 Months",
    learning_roadmap: normalizedPhases.length > 0 ? normalizedPhases : fallbackPhases,
    projects: normalizedProjects.length > 0 ? normalizedProjects : fallbackDeliverables,
    courses: asStringArray(raw?.courses, preset.courses, 6),
    detected_field: ctx.field,
    deliverables_heading: preset.deliverablesHeading,
    tools_label: preset.toolsLabel,
    certifications: asStringArray(raw?.certifications, preset.certifications, 4),
    weekly_rhythm:
      typeof raw?.weekly_rhythm === "string" && raw.weekly_rhythm.trim()
        ? raw.weekly_rhythm.trim()
        : `${ctx.weeklyHours}: dedicate 60% to core skill mastery & credentials, 25% to applied case/portfolio deliverables, and 15% to mock interviews.`,
    target_role_resolved: roleLabel,
    target_org_resolved: orgLabel,
    experience_level_resolved: ctx.experienceLevel,
  };
}
