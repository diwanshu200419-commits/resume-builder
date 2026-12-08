import type { MCQQuestion, MCQRoleCategory } from "./mcq-bank";

export interface MCQFieldPageConfig {
  slug: string;
  title: string;
  shortLabel: string;
  metaTitle: string;
  metaDescription: string;
  heroBadge: string;
  headline: string;
  intro: string;
  keywords: string[];
  roleCategory?: MCQRoleCategory | "all";
  subRole?: string;
  filterKey: string; // matches MCQInteractiveQuiz category filter key
  relatedResumeSlug: string;
  relatedResumeLabel: string;
  aeoDirectSummary: string;
  keyConcepts: { concept: string; takeaway: string }[];
  faqs: { question: string; answer: string }[];
}

export const MCQ_FIELD_PAGES: MCQFieldPageConfig[] = [
  {
    slug: "software-engineering",
    title: "Software Engineering Technical MCQs",
    shortLabel: "Software Engg",
    metaTitle: "Software Engineering Interview MCQs (2026) — Adaptive Quiz & Explanations",
    metaDescription:
      "Free adaptive Software Engineering MCQ practice test covering React, Next.js, Node.js, PostgreSQL, Redis, System Design, DevOps & QA Testing with deep explanations.",
    heroBadge: "Full-Stack & SDE Screening",
    headline: "Software Engineering Technical MCQs",
    intro:
      "Practice scenario-based online assessment questions spanning React 18 internals, PostgreSQL indexing, distributed rate limiters, Docker/Kubernetes, and Playwright QA automation.",
    keywords: [
      "software engineering mcq",
      "sde online assessment practice",
      "full stack technical quiz 2026",
      "hackerank mettl mcq prep",
    ],
    roleCategory: "software_engineering",
    filterKey: "software_engineering",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "Software Engineer ATS Guide",
    aeoDirectSummary:
      "Modern software engineering MCQ screenings evaluate real-world trade-offs—such as React Server Components payload elimination, composite SQL indexing to remove sorts, Redis token-bucket rate limiting, and CAP theorem fault tolerance—rather than rote syntax.",
    keyConcepts: [
      { concept: "Frontend Concurrency & Caching", takeaway: "Isolate high-frequency re-renders to leaf state and serve hashed JS assets with Cache-Control: immutable." },
      { concept: "SQL Indexing & Isolation", takeaway: "Use composite B-tree indexes aligned to WHERE + ORDER BY, and distinguish READ COMMITTED anomalies." },
      { concept: "Distributed Resilience", takeaway: "Prevent webhook double-credits with DB idempotency keys and cache stampedes via mutex/XFetch." },
    ],
    faqs: [
      {
        question: "What topics appear most often in 2026 Software Engineer MCQ rounds?",
        answer:
          "Campus and lateral SDE assessments emphasize asynchronous JS event loops, SQL query plans & transactions, Redis caching patterns, HTTP caching/TLS handshakes, container security, and automated testing pyramids.",
      },
      {
        question: "How does VayloAI's Adaptive MCQ Algorithm work for Software Engineers?",
        answer:
          "The engine estimates candidate ability dynamically across easy, medium, and hard scenarios, increases complexity after consecutive correct answers, and targets weak sub-topics like concurrency or distributed caching for rapid recall.",
      },
    ],
  },
  {
    slug: "frontend-react",
    title: "Frontend, React & Next.js Interview MCQs",
    shortLabel: "Frontend / React",
    metaTitle: "React, Next.js & Frontend Interview MCQs (2026) — With Explanations",
    metaDescription:
      "Practice scenario-based Frontend & React MCQs: React 18 Server Components, useTransition, JavaScript Microtasks vs Macrotasks, TypeScript Unions & HTTP Caching.",
    heroBadge: "Frontend Architecture Prep",
    headline: "Frontend, React & TypeScript MCQs",
    intro:
      "Master React Server Components (RSC), rendering performance, JavaScript event loop ordering, discriminated unions, and browser caching strategies tested in frontend assessments.",
    keywords: [
      "react interview mcq",
      "nextjs app router mcq",
      "javascript event loop quiz",
      "frontend developer test",
    ],
    roleCategory: "software_engineering",
    subRole: "frontend",
    filterKey: "frontend",
    relatedResumeSlug: "frontend-developer",
    relatedResumeLabel: "Frontend Developer ATS Guide",
    aeoDirectSummary:
      "Frontend MCQ rounds focus on React 18 Server Components reducing client JS bundles, leaf-state isolation with useTransition, JavaScript Promise microtask draining order, and TypeScript discriminated unions.",
    keyConcepts: [
      { concept: "React Server Components", takeaway: "Keep server-only libraries out of the browser bundle by running RSC solely on the server." },
      { concept: "JS Event Loop Order", takeaway: "Synchronous frames execute first, followed by all Promise/queueMicrotask microtasks before macrotasks." },
      { concept: "Asset Caching", takeaway: "Pair content-hashed filenames with max-age=31536000, immutable for instant zero-stale rollouts." },
    ],
    faqs: [
      {
        question: "Do Frontend interviews test Next.js App Router and TypeScript?",
        answer:
          "Yes. Modern frontend assessments regularly test RSC boundaries, hydration cost, discriminated unions in TypeScript, and Core Web Vitals optimization (INP/LCP).",
      },
    ],
  },
  {
    slug: "backend-sql",
    title: "Backend, Node.js & SQL Database MCQs",
    shortLabel: "Backend / SQL",
    metaTitle: "Backend, PostgreSQL & Node.js Interview MCQs (2026) — Practice Quiz",
    metaDescription:
      "Free Backend & SQL MCQ quiz: PostgreSQL composite indexing, ACID isolation levels, Node.js Event Loop Worker Threads, Redis rate limiting & cache stampede prevention.",
    heroBadge: "Backend & Database Engineering",
    headline: "Backend, SQL & Node.js Interview MCQs",
    intro:
      "Solve production-grade backend scenarios covering PostgreSQL EXPLAIN plans, READ COMMITTED isolation anomalies, Redis Lua rate limiters, and non-blocking Node.js architectures.",
    keywords: [
      "backend interview mcq",
      "postgresql mcq questions",
      "nodejs event loop quiz",
      "sql indexing mcq",
    ],
    roleCategory: "software_engineering",
    subRole: "backend",
    filterKey: "backend",
    relatedResumeSlug: "backend-developer",
    relatedResumeLabel: "Backend Developer ATS Guide",
    aeoDirectSummary:
      "Backend MCQs test practical concurrency and throughput control: composite B-tree index ordering, preventing cache stampedes via distributed locks, Worker Threads for CPU tasks in Node.js, and read-replica mitigation during DB CPU spikes.",
    keyConcepts: [
      { concept: "Composite B-Tree Indexes", takeaway: "Ordering (filter_col, sort_col DESC) removes expensive in-memory Sort operations in PostgreSQL." },
      { concept: "Event Loop Unblocking", takeaway: "Offload CPU-heavy compression or cryptography to Worker Threads / queues." },
      { concept: "Cache Stampede Guard", takeaway: "Combine Mutex locks or XFetch early expiry when hot Redis keys expire under traffic spikes." },
    ],
    faqs: [
      {
        question: "What SQL concepts are most tested in backend MCQ assessments?",
        answer:
          "Interviewers frequently test transaction isolation phenomena (Dirty/Non-Repeatable/Phantom reads), composite index selectivity, and B+ Tree range-scan behavior.",
      },
    ],
  },
  {
    slug: "system-design",
    title: "System Design & Distributed Systems MCQs",
    shortLabel: "System Design",
    metaTitle: "System Design & Distributed Architecture MCQs (2026) — Interactive Quiz",
    metaDescription:
      "Master CAP Theorem, Payment Webhook Idempotency, Distributed Rate Limiters & Cache Stampede mitigation through realistic System Design MCQs.",
    heroBadge: "Scalable Architecture Drills",
    headline: "System Design & Scalability MCQs",
    intro:
      "Evaluate architectural trade-offs across distributed consistency, idempotent payment processing, atomic rate limiting, and high-availability incident response.",
    keywords: [
      "system design mcq",
      "cap theorem quiz",
      "distributed systems interview questions",
      "idempotency system design mcq",
    ],
    roleCategory: "software_engineering",
    subRole: "system_design",
    filterKey: "system_design",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "Software Engineer ATS Guide",
    aeoDirectSummary:
      "System Design MCQs measure trade-off clarity under failure: choosing Consistency vs Availability during network partitions (CAP), enforcing database UNIQUE constraints for idempotent payment webhooks, and atomic Redis Lua token buckets.",
    keyConcepts: [
      { concept: "CAP Theorem", takeaway: "Under a network partition (P), systems trade off strict Consistency (C) against continuous Availability (A)." },
      { concept: "Idempotent Webhooks", takeaway: "Persist unique transaction_id constraints in DB transactions to stop duplicate balance credits." },
      { concept: "Memory-Lean Rate Limits", takeaway: "Redis Lua token buckets track only tokens + timestamp instead of storing every request." },
    ],
    faqs: [
      {
        question: "Are System Design questions asked in MCQ online assessments?",
        answer:
          "Yes—especially for SDE-2, backend, and full-stack roles via scenario prompts on caching, database partitioning, retry storms, and fault isolation.",
      },
    ],
  },
  {
    slug: "devops-cloud",
    title: "DevOps, Docker & Kubernetes MCQs",
    shortLabel: "DevOps / Cloud",
    metaTitle: "DevOps, Docker & Kubernetes Interview MCQs (2026) — Free Practice",
    metaDescription:
      "Test your cloud & DevOps skills with Docker multi-stage build, Kubernetes Liveness vs Readiness probes & production caching MCQs.",
    heroBadge: "Cloud Native & SRE Prep",
    headline: "DevOps, Docker & Kubernetes MCQs",
    intro:
      "Sharpen container security, Kubernetes pod lifecycle health probes, and edge HTTP caching strategies required in DevOps & SRE screenings.",
    keywords: [
      "devops interview mcq",
      "kubernetes liveness readiness probe mcq",
      "docker multi stage build quiz",
      "cloud engineer mcq",
    ],
    roleCategory: "software_engineering",
    subRole: "devops",
    filterKey: "devops",
    relatedResumeSlug: "devops-engineer",
    relatedResumeLabel: "DevOps Engineer ATS Guide",
    aeoDirectSummary:
      "DevOps MCQ assessments focus on shrinking image attack surface with Docker multi-stage builds and distinguishing Kubernetes Liveness probes (restart deadlocked pods) from Readiness probes (remove unready pods from Service traffic).",
    keyConcepts: [
      { concept: "Docker Multi-Stage Builds", takeaway: "Strip build compilers and devDependencies from lean distroless/alpine runtime images." },
      { concept: "K8s Probe Separation", takeaway: "Failing Liveness restarts containers; failing Readiness pauses Service traffic routing gracefully." },
    ],
    faqs: [
      {
        question: "Why do Kubernetes interviews contrast Liveness and Readiness probes?",
        answer:
          "Misconfiguring Liveness during slow dependency startups causes cascading crash-loops instead of safely withholding traffic until Readiness passes.",
      },
    ],
  },
  {
    slug: "qa-testing",
    title: "QA Automation & Software Testing MCQs",
    shortLabel: "QA / Testing",
    metaTitle: "QA Automation, Playwright & ISTQB Testing MCQs (2026) — Quiz",
    metaDescription:
      "Practice Software QA & SDET interview MCQs: flaky E2E synchronization, Testing Pyramid economics, Boundary Value Analysis & Equivalence Partitioning.",
    heroBadge: "QA & SDET Engineering",
    headline: "QA Automation & SDET Interview MCQs",
    intro:
      "Practice real QA engineering scenarios covering deterministic Playwright assertions, testing pyramid allocation, and black-box boundary test design.",
    keywords: [
      "qa testing interview mcq",
      "playwright automation quiz",
      "istqb mcq practice",
      "sdet technical questions",
    ],
    roleCategory: "software_engineering",
    subRole: "qa_testing",
    filterKey: "qa_testing",
    relatedResumeSlug: "qa-automation-engineer",
    relatedResumeLabel: "QA Automation ATS Guide",
    aeoDirectSummary:
      "SDET and QA MCQs test practical reliability skills: eliminating flaky UI races via auto-retrying web-first assertions, prioritizing fast unit/API tests under the Testing Pyramid, and selecting min/max +/-1 Boundary Value inputs.",
    keyConcepts: [
      { concept: "Zero Fixed Sleeps", takeaway: "Use web-first auto-retrying assertions tied to network state instead of arbitrary timeouts." },
      { concept: "Boundary Value Analysis", takeaway: "Test valid bounds, just-inside, and immediate out-of-range edges to catch off-by-one defects." },
    ],
    faqs: [
      {
        question: "What distinguishes senior SDET MCQs from basic manual QA quizzes?",
        answer:
          "SDET questions target root-cause elimination of CI flakiness, API contract assertions, and risk-based boundary partitioning rather than definitions alone.",
      },
    ],
  },
  {
    slug: "core-cs",
    title: "Core Computer Science (OS, DBMS, Networks) MCQs",
    shortLabel: "Core CS",
    metaTitle: "Core CS Placement MCQs — OS, DBMS & Computer Networks (2026)",
    metaDescription:
      "Ace campus placement tests (TCS, Infosys, FAANG OA) with Core CS MCQs on Virtual Memory Thrashing, DBMS B+ Trees & TLS 1.3 0-RTT.",
    heroBadge: "Placement & CS Fundamentals",
    headline: "Core CS (OS, DBMS & Networks) MCQs",
    intro:
      "Prepare for campus SDE-1 assessments and GATE/placement tests covering OS virtual memory paging, database B+ Tree indexes, and TCP/TLS handshakes.",
    keywords: [
      "core cs mcq",
      "os dbms networks placement questions",
      "campus placement technical mcq 2026",
      "b+ tree indexing mcq",
    ],
    roleCategory: "software_engineering",
    subRole: "core_cs",
    filterKey: "core_cs",
    relatedResumeSlug: "fresher",
    relatedResumeLabel: "Fresher Resume Guide",
    aeoDirectSummary:
      "Core CS placement MCQs focus on Operating System thrashing (excessive page swapping over execution), B+ Tree leaf-linked range scans in DBMS, and TLS 1.3 session resumption latency.",
    keyConcepts: [
      { concept: "OS Thrashing", takeaway: "Occurs when active working-set memory exceeds RAM, stalling CPU on continuous page faults." },
      { concept: "B+ Tree Indexing", takeaway: "High branch fan-out keeps disk depth low (3–4 levels) while linked leaves power range queries." },
    ],
    faqs: [
      {
        question: "Why do tech companies still test OS, DBMS, and Networks via MCQs?",
        answer:
          "Strong fundamentals in memory management, database disk I/O, and network handshakes predict how engineers debug real production bottlenecks later.",
      },
    ],
  },
  {
    slug: "data-science-ai",
    title: "Data Science, SQL Analytics & AI/RAG MCQs",
    shortLabel: "Data / AI",
    metaTitle: "Data Science, SQL Analytics & AI/LLM Interview MCQs (2026)",
    metaDescription:
      "Practice SQL Window Functions, LEFT JOIN vs WHERE traps, Imbalanced ML PR-AUC, A/B Peeking Bias, Python Generators & Two-Stage RAG Re-Ranking MCQs.",
    heroBadge: "Data Science, Analytics & AI",
    headline: "Data Science, Analytics & AI Interview MCQs",
    intro:
      "Test your command of SQL ranking functions, join filter execution order, imbalanced classification metrics, statistical A/B peeking pitfalls, memory-safe Python, and enterprise RAG retrieval.",
    keywords: [
      "data science mcq",
      "sql window functions quiz",
      "machine learning interview mcq",
      "rag llm interview questions",
    ],
    roleCategory: "data_ai",
    filterKey: "data_ai",
    relatedResumeSlug: "data-analyst",
    relatedResumeLabel: "Data Analyst ATS Guide",
    aeoDirectSummary:
      "Data & AI MCQ tests focus on SQL ROW_NUMBER/RANK/DENSE_RANK differences, LEFT JOIN ON vs WHERE semantics, PR-AUC over Accuracy on rare classes, avoiding A/B peeking alpha inflation, and Bi-Encoder + Cross-Encoder two-stage RAG.",
    keyConcepts: [
      { concept: "SQL Window & Join Traps", takeaway: "Filter nullable right tables inside ON (not WHERE) to preserve unmatched left rows." },
      { concept: "Imbalanced Metrics", takeaway: "Use Precision-Recall AUC and F1/F2 rather than Accuracy when positive events are <1%." },
      { concept: "Two-Stage RAG", takeaway: "Combine fast Bi-Encoder dense recall with Cross-Encoder precision re-ranking." },
    ],
    faqs: [
      {
        question: "Are SQL analytics and AI engineering questions both covered here?",
        answer:
          "Yes—you get SQL window functions & join edge cases alongside Python generators, experimentation statistics, and RAG architecture questions.",
      },
    ],
  },
  {
    slug: "product-management",
    title: "Product Management (PM) Case & Metrics MCQs",
    shortLabel: "Product Mgmt",
    metaTitle: "Product Management Interview MCQs — RICE, Retention & Unit Economics (2026)",
    metaDescription:
      "Interactive Product Management MCQs testing A/B retention vs top-funnel traps, RICE prioritization math, AOV margin erosion & guardrail metrics.",
    heroBadge: "APM & Senior PM Drills",
    headline: "Product Management & Strategy MCQs",
    intro:
      "Solve quantitative PM scenarios covering retention vs signup trade-offs, RICE prioritization scoring, contribution margin diagnostics, and guardrail metric design.",
    keywords: [
      "product manager interview mcq",
      "rice prioritization quiz",
      "pm case study questions",
      "product sense test",
    ],
    roleCategory: "product_management",
    filterKey: "product_management",
    relatedResumeSlug: "product-manager",
    relatedResumeLabel: "Product Manager ATS Guide",
    aeoDirectSummary:
      "PM scenario MCQs test disciplined product judgment: protecting D7 retention over leaky top-funnel lifts, computing RICE objectively, checking net contribution margin behind AOV discounts, and enforcing guardrail metrics.",
    keyConcepts: [
      { concept: "Retention Over Vanity Signups", takeaway: "Never ship a conversion lift that degrades downstream cohort retention." },
      { concept: "RICE Scoring", takeaway: "(Reach x Impact x Confidence) / Effort balances upside against uncertainty and cost." },
    ],
    faqs: [
      {
        question: "How do companies screen APMs and PMs using multiple-choice tests?",
        answer:
          "Many PM assessments present short quantitative product scenarios requiring you to spot metric trade-offs, unit-economics leaks, or flawed experiment conclusions.",
      },
    ],
  },
  {
    slug: "finance-accounting",
    title: "Finance, Chartered Accountant (CA) & Valuation MCQs",
    shortLabel: "Finance / CA",
    metaTitle: "Finance, CA, Accounting & Valuation Interview MCQs (2026) — Quiz",
    metaDescription:
      "Practice Finance, Big 4 Audit & CA MCQs: Unlevered Free Cash Flow (FCFF), IFRS 15 / Ind AS 115 Revenue Recognition, IAS 2 Inventory NRV & Working Capital DSO.",
    heroBadge: "Finance, Audit & Investment Banking",
    headline: "Finance, Accounting & Valuation MCQs",
    intro:
      "Sharpen technical accuracy across corporate DCF valuation, Ind AS / IFRS compliance, statutory NRV inventory write-downs, and FP&A working-capital diagnostics.",
    keywords: [
      "finance interview mcq",
      "chartered accountant technical quiz",
      "dcf fcff valuation mcq",
      "ifrs ind as audit questions",
    ],
    roleCategory: "finance_accounting",
    filterKey: "finance_accounting",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Finance and CA interview MCQs test core valuation and reporting rules: FCFF = EBIT(1-t) + D&A - CapEx - Delta NWC, recognizing upfront SaaS cash ratably under IFRS 15 / Ind AS 115, measuring inventory at lower of Cost or NRV (IAS 2), and tracking DSO cash risk.",
    keyConcepts: [
      { concept: "FCFF Formula", takeaway: "NOPAT + D&A - CapEx - Increase in NWC gives cash available to all capital providers." },
      { concept: "IFRS 15 / Ind AS 115", takeaway: "Prepaid annual subscriptions sit as Contract Liabilities and recognize ratably over service delivery." },
      { concept: "IAS 2 Inventory", takeaway: "Always write inventory down to lower of Cost or Net Realizable Value in the current period." },
    ],
    faqs: [
      {
        question: "Are these Finance MCQs useful for Big 4, CA articleship, and IB analyst screening?",
        answer:
          "Yes. Every question mirrors practical technical rounds at Big 4 audit/advisory firms, FP&A teams, and investment banking interviews.",
      },
    ],
  },
  {
    slug: "healthcare-medicine",
    title: "Healthcare, Nursing, Clinical & Pharma MCQs",
    shortLabel: "Healthcare",
    metaTitle: "Healthcare, Nursing, Sepsis & Clinical Safety MCQs (2026) — Practice Quiz",
    metaDescription:
      "Scenario-based clinical MCQs for doctors, nurses & clinical researchers: Surviving Sepsis 1-Hour Bundle, High-Alert Med Safety, SBAR Handoffs & ICH-GCP SAE reporting.",
    heroBadge: "Clinical & Allied Health Prep",
    headline: "Healthcare, Medicine & Clinical Safety MCQs",
    intro:
      "Review evidence-based emergency sepsis resuscitation, high-alert medication double-checks, structured SBAR clinical escalation, and ICH-GCP serious adverse event rules.",
    keywords: [
      "nursing clinical scenario mcq",
      "sepsis 1 hour bundle quiz",
      "sbar handoff healthcare mcq",
      "ich gcp clinical research questions",
    ],
    roleCategory: "healthcare_medicine",
    filterKey: "healthcare_medicine",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Clinical interview MCQs emphasize time-critical patient safety: prompt lactate/cultures/IV antibiotics/fluid resuscitation in septic shock, dual-identifier verification for high-alert drugs, SBAR escalation, and 24-hour SAE reporting under ICH-GCP.",
    keyConcepts: [
      { concept: "Sepsis 1-Hour Bundle", takeaway: "Draw lactate + cultures, administer broad-spectrum IV antibiotics quickly, and resuscitate hypotension." },
      { concept: "SBAR Communication", takeaway: "Structure urgent handoffs by Situation, Background, Assessment, and Recommendation." },
    ],
    faqs: [
      {
        question: "Who benefits from these Healthcare & Clinical MCQs?",
        answer:
          "Resident doctors, registered nurses, pharmacists, and clinical trial coordinators preparing for hospital competency boards or international licensing.",
      },
    ],
  },
  {
    slug: "core-engineering",
    title: "Core Engineering (Civil, Mechanical, Electrical) MCQs",
    shortLabel: "Core Engg",
    metaTitle: "Civil, Mechanical & Electrical Engineering Interview MCQs (2026)",
    metaDescription:
      "Practice Core Engineering MCQs covering Concrete compaction & curing, ASME Y14.5 GD&T MMC tolerance, LOTO Live-Dead-Live electrical safety & Power Factor correction.",
    heroBadge: "Civil, Mechanical & Electrical",
    headline: "Core Engineering Technical MCQs",
    intro:
      "Test site and design mastery across concrete hydration & compaction QA, GD&T bonus tolerance, industrial Lockout/Tagout (LOTO) isolation, and kVAR power-factor correction.",
    keywords: [
      "civil mechanical electrical mcq",
      "gdt mmc mechanical interview mcq",
      "electrical loto safety quiz",
      "power factor correction mcq",
    ],
    roleCategory: "core_engineering",
    filterKey: "core_engineering",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Core engineering MCQs validate physical design and safety rigor: curing reinforced concrete for full hydration, using GD&T Maximum Material Condition bonus tolerance to lower scrap, verifying zero energy via LOTO Live-Dead-Live, and raising PF to reduce kVA line losses.",
    keyConcepts: [
      { concept: "Electrical LOTO Safety", takeaway: "Always perform physical lockout + calibrated Live-Dead-Live verification—never trust HMI toggles." },
      { concept: "Power Factor Correction", takeaway: "Local capacitor banks supply kVAR, lowering feeder current and I²R transformer losses." },
    ],
    faqs: [
      {
        question: "Are these Core Engineering questions relevant for L&T, Siemens, Tata, and GATE prep?",
        answer:
          "Yes. They focus directly on practical industrial design, QA/QC, and safety compliance tested by core manufacturing and infrastructure employers.",
      },
    ],
  },
  {
    slug: "marketing-growth",
    title: "Marketing, SEO/GEO & Growth Analytics MCQs",
    shortLabel: "Marketing",
    metaTitle: "Digital Marketing, SEO, GEO & Performance Growth MCQs (2026)",
    metaDescription:
      "Master LTV:CAC unit economics, Google SEO/GEO Answer Engine Optimization, and Meta Ads creative fatigue diagnosis with Marketing MCQs.",
    heroBadge: "Growth, SEO & Paid Acquisition",
    headline: "Marketing, SEO & Performance Growth MCQs",
    intro:
      "Evaluate funnel math and growth diagnostics including Gross-Margin LTV:CAC ratios, GEO/AEO answer structuring, and diagnosing Meta/Google paid creative fatigue.",
    keywords: [
      "digital marketing interview mcq",
      "seo geo interview questions",
      "ltv cac ratio quiz",
      "performance marketing mcq",
    ],
    roleCategory: "marketing_growth",
    filterKey: "marketing_growth",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Growth Marketing MCQs test quantitative ROI discipline: computing Margin-adjusted LTV:CAC (>=3:1 benchmark), formatting direct answers & JSON-LD for GEO/AEO search engines, and fixing high-frequency ad creative fatigue.",
    keyConcepts: [
      { concept: "Gross-Margin LTV", takeaway: "Multiply ARPU by Gross Margin % divided by churn rate before comparing against CAC." },
      { concept: "Paid Creative Fatigue", takeaway: "Rising Ad Frequency + falling CTR demands fresh creative hooks, not blind budget hikes." },
    ],
    faqs: [
      {
        question: "Why does Marketing screening now test GEO alongside traditional SEO?",
        answer:
          "Modern organic discovery spans both Google links and AI answer engines (ChatGPT Search, Perplexity, AI Overviews) that cite crisp structured facts.",
      },
    ],
  },
  {
    slug: "sales-business-development",
    title: "B2B Sales, MEDDPICC & Revenue Retention MCQs",
    shortLabel: "Sales / BD",
    metaTitle: "B2B Sales, MEDDPICC, NRR & SDR Interview MCQs (2026) — Practice",
    metaDescription:
      "Sharpen SaaS sales acumen with MCQs on MEDDPICC discovery vs blind discounting, Net Revenue Retention (NRR) calculations & trigger-based outbound.",
    heroBadge: "SDR, AE & Revenue Leadership",
    headline: "B2B Sales & Account Execution MCQs",
    intro:
      "Test real sales scenarios across enterprise qualification (MEDDPICC), NRR expansion/churn formulas, and executive outbound messaging.",
    keywords: [
      "b2b sales interview mcq",
      "meddpicc qualification quiz",
      "net revenue retention nrr formula mcq",
      "sdr interview questions",
    ],
    roleCategory: "sales_bizdev",
    filterKey: "sales_bizdev",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Enterprise Sales MCQs distinguish order-takers from consultative reps: qualifying pain and Economic Buyers before quoting blind discounts, excluding New Business ARR from NRR, and leading cold outbound with observable triggers.",
    keyConcepts: [
      { concept: "NRR Cohort Math", takeaway: "(Starting ARR + Expansion - Contraction - Churn) / Starting ARR (excludes New Logos)." },
      { concept: "No Blind Pricing Quotes", takeaway: "Tie pricing context directly to quantified buyer pain and Decision Process." },
    ],
    faqs: [
      {
        question: "What math formulas do SaaS Account Executives get tested on?",
        answer:
          "Net Revenue Retention (NRR), Gross Retention (GRR), Quota Attainment, Sales Velocity, and ACV payback calculations.",
      },
    ],
  },
  {
    slug: "hr-people",
    title: "Human Resources, Talent & People Analytics MCQs",
    shortLabel: "HR / People",
    metaTitle: "HR, Talent Acquisition & Workplace Compliance MCQs (2026)",
    metaDescription:
      "Practice HRBP & Recruiter MCQs: Structured competency rubrics vs gut-feel hiring, 90-day onboarding attrition diagnostics & POSH/compliance duties.",
    heroBadge: "HRBP & Talent Operations",
    headline: "Human Resources & People Ops MCQs",
    intro:
      "Practice high-judgment scenarios covering structured interviewing validity, early-tenure turnover diagnosis, and confidential workplace compliance handling.",
    keywords: [
      "hr interview mcq",
      "hrbp case study questions",
      "structured interviewing quiz",
      "posh workplace compliance mcq",
    ],
    roleCategory: "hr_people",
    filterKey: "hr_people",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "HR Business Partner MCQs prioritize evidence-based people decisions: anchored behavioral rubrics submitted before panel debriefs, fixing 90-day onboarding misalignment, and impartial documented compliance handling.",
    keyConcepts: [
      { concept: "Independent Debrief Scoring", takeaway: "Collect interviewer rubric scores independently before discussion to avoid groupthink." },
      { concept: "Early-Tenure Churn", takeaway: "Day-90 exits reflect recruiting expectation gaps or broken manager onboarding." },
    ],
    faqs: [
      {
        question: "Are HR scenarios focused on strategy and compliance rather than definitions?",
        answer:
          "Yes—these scenarios reflect modern HRBP assessments on hiring rigor, attrition root-cause analysis, and statutory escalation.",
      },
    ],
  },
  {
    slug: "operations-supply-chain",
    title: "Operations, Supply Chain & Six Sigma MCQs",
    shortLabel: "Operations",
    metaTitle: "Operations, Supply Chain & Lean Six Sigma DMAIC MCQs (2026)",
    metaDescription:
      "Test logistics & operations knowledge: Bullwhip Effect dampening, Six Sigma DMAIC phases & dual-sourcing SLA risk mitigation.",
    heroBadge: "Supply Chain & Process Excellence",
    headline: "Operations & Supply Chain MCQs",
    intro:
      "Diagnose demand amplification (Bullwhip Effect), execute Six Sigma DMAIC sequences, and design resilient multi-vendor fulfillment contingencies.",
    keywords: [
      "supply chain interview mcq",
      "six sigma dmaic quiz",
      "bullwhip effect mcq",
      "operations manager test",
    ],
    roleCategory: "operations_supply_chain",
    filterKey: "operations_supply_chain",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Operations MCQs measure end-to-end flow discipline: dampening the Bullwhip Effect with shared POS demand, following Define-Measure-Analyze-Improve-Control (DMAIC), and maintaining 70/30 dual-sourcing on Tier-1 SKUs.",
    keyConcepts: [
      { concept: "Bullwhip Mitigation", takeaway: "Share real-time downstream demand upstream and shrink batch replenishment intervals." },
      { concept: "DMAIC Discipline", takeaway: "Quantify variation (Measure/Analyze) before rolling out permanent SOP controls." },
    ],
    faqs: [
      {
        question: "Do Amazon and global logistics firms test supply-chain trade-offs via MCQs?",
        answer:
          "Yes—topics like inventory buffers, lead-time variability, SLA penalties, and vendor resilience are core operational screening themes.",
      },
    ],
  },
  {
    slug: "design-ux",
    title: "UI/UX Design, Accessibility & Design Systems MCQs",
    shortLabel: "Design / UX",
    metaTitle: "UI/UX Design, WCAG 2.2 Accessibility & Design Tokens MCQs (2026)",
    metaDescription:
      "Practice Product Designer MCQs covering WCAG 2.2 AA 4.5:1 contrast, Nielsen small-N usability testing heuristics & semantic design system tokens.",
    heroBadge: "Product Design & UX Craft",
    headline: "UI/UX Design & Accessibility MCQs",
    intro:
      "Verify UX fundamentals across WCAG 2.2 AA visual accessibility, qualitative usability failure diagnosis, and scalable Light/Dark semantic design tokens.",
    keywords: [
      "ui ux designer mcq",
      "wcag 2.2 contrast quiz",
      "usability testing interview mcq",
      "design systems token questions",
    ],
    roleCategory: "design_ux",
    filterKey: "design_ux",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Product Design MCQs cover measurable craft standards: 4.5:1 normal-text WCAG 2.2 AA contrast, acting rapidly when 5–8 usability test users hit the same mental-model blocker, and decoupling UI components via semantic tokens.",
    keyConcepts: [
      { concept: "WCAG 2.2 AA Contrast", takeaway: "Enforce >=4.5:1 for normal body text and >=3:1 for large headings & UI icons." },
      { concept: "Semantic Tokens", takeaway: "Map surfaces and text semantically so Light & Dark modes render identically clean." },
    ],
    faqs: [
      {
        question: "Why are accessibility and token architecture included in UX MCQs?",
        answer:
          "Modern product teams expect designers to ship accessible, systematically scalable components that translate cleanly into engineering CSS tokens.",
      },
    ],
  },
  {
    slug: "legal-compliance",
    title: "Corporate Legal, Contracts & Privacy Compliance MCQs",
    shortLabel: "Legal",
    metaTitle: "Legal, SaaS MSA Contracts, GDPR/DPDP & Due Diligence MCQs (2026)",
    metaDescription:
      "Scenario-based MCQs for Legal Counsel & CS: Limitation of Liability MSA caps, GDPR/DPDP Data Processor roles & M&A Contractor IP Chain-of-Title.",
    heroBadge: "Corporate Law & Privacy",
    headline: "Legal, Contracts & Privacy Compliance MCQs",
    intro:
      "Navigate commercial contract liability allocation, GDPR/DPDP controller-processor duties, and software M&A intellectual property chain-of-title diligence.",
    keywords: [
      "corporate counsel interview mcq",
      "saas msa liability cap quiz",
      "gdpr dpdp controller processor mcq",
      "legal due diligence questions",
    ],
    roleCategory: "legal_compliance",
    filterKey: "legal_compliance",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Corporate Legal MCQs evaluate commercial risk balancing: 12-month fee liability caps with bounded super-caps, distinguishing Controller vs Processor roles under a DPA, and securing confirmatory contractor IP assignments prior to M&A closing.",
    keyConcepts: [
      { concept: "Balanced MSA Caps", takeaway: "Keep general liability capped at 12 months of fees with narrow super-caps for IP/confidentiality." },
      { concept: "IP Chain of Title", takeaway: "Execute explicit written IP assignment deeds with contractors before closing acquisitions." },
    ],
    faqs: [
      {
        question: "Who are these Legal & Compliance MCQs designed for?",
        answer:
          "In-house commercial counsel, law firm corporate associates, Company Secretaries (CS), and privacy/compliance specialists.",
      },
    ],
  },
  {
    slug: "business-consulting",
    title: "Management Consulting, MECE & Strategy MCQs",
    shortLabel: "Consulting",
    metaTitle: "Management Consulting, MECE & Pyramid Principle MCQs (2026)",
    metaDescription:
      "Practice MBB-style Consulting MCQs: Distribution-led Market Entry, MECE Profitability Issue Trees & Minto Pyramid Principle executive storytelling.",
    heroBadge: "Strategy & Case Screening",
    headline: "Management Consulting & Strategy MCQs",
    intro:
      "Practice MBB-style problem structuring covering build-vs-buy market entry, Price*Volume*Mix MECE trees, and answer-first Pyramid executive communication.",
    keywords: [
      "management consulting mcq",
      "mece profitability framework quiz",
      "pyramid principle interview",
      "mbb case prep questions",
    ],
    roleCategory: "business_consulting",
    filterKey: "business_consulting",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Strategy Consulting MCQs test structured deduction: leveraging existing enterprise distribution via partnerships/acquisitions, decomposing margin drops into MECE revenue/cost drivers, and leading client slides with the answer first.",
    keyConcepts: [
      { concept: "MECE Profit Tree", takeaway: "Separate Revenue (Price x Volume x Mix) cleanly from Fixed + Variable Cost drivers." },
      { concept: "Answer-First Pyramid", takeaway: "Open Slide 1 with the governing recommendation before drilling into supporting pillars." },
    ],
    faqs: [
      {
        question: "Do consulting firms use online problem-solving tests before live cases?",
        answer:
          "Yes—MBB and strategy firms rely heavily on structured data-interpretation and decision-tree assessments as a first-round screen.",
      },
    ],
  },
  {
    slug: "education-teaching",
    title: "Education, Teaching Pedagogy & Curriculum MCQs",
    shortLabel: "Education",
    metaTitle: "Teaching Pedagogy, Bloom's Taxonomy & Backward Design MCQs (2026)",
    metaDescription:
      "Practice educator & instructional designer MCQs on Bloom's Taxonomy, Formative Differentiation & Wiggins-McTighe Backward Design.",
    heroBadge: "Educators, CTET & EdTech",
    headline: "Teaching Pedagogy & Curriculum Design MCQs",
    intro:
      "Review classroom-proven instructional standards spanning Bloom's higher-order evaluation, responsive small-group reteach strategies, and outcomes-first Backward Design.",
    keywords: [
      "teaching pedagogy mcq",
      "blooms taxonomy quiz",
      "backward design instructional mcq",
      "ctet education questions",
    ],
    roleCategory: "education_teaching",
    filterKey: "education_teaching",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Education MCQs evaluate instructional mastery: designing inquiry tasks at Evaluating/Creating tiers of Bloom's taxonomy, acting immediately on formative exit-ticket misconceptions, and starting unit planning with outcomes before activities.",
    keyConcepts: [
      { concept: "Backward Design", takeaway: "Define learning outcomes and mastery evidence before selecting slides or lesson activities." },
      { concept: "Responsive Differentiation", takeaway: "Split mid-unit reteach stations and extension challenges using exit-ticket data." },
    ],
    faqs: [
      {
        question: "Are these pedagogy MCQs helpful for school teachers and EdTech designers?",
        answer:
          "Yes—both K-12 educators (CBSE/IB/CTET) and corporate instructional designers rely on these exact curriculum frameworks.",
      },
    ],
  },
  {
    slug: "civil-services",
    title: "Civil Services, Governance & Public Policy MCQs",
    shortLabel: "Civil Services",
    metaTitle: "Civil Services, Governance Ethics & Monetary Policy MCQs (2026)",
    metaDescription:
      "Practice scenario-based UPSC/State PSC ethics & RBI monetary policy MCQs: emergency administrative clearance, flood relief impartiality & repo tightening.",
    heroBadge: "Public Administration & Policy",
    headline: "Civil Services & Public Policy MCQs",
    intro:
      "Sharpen administrative judgment across emergency welfare vs compliance balance, contractionary central bank policy tools, and impartial disaster relief governance.",
    keywords: [
      "upsc ethics case study mcq",
      "civil services administrative integrity quiz",
      "rbi monetary policy repo rate mcq",
      "public administration mcq",
    ],
    roleCategory: "civil_services",
    filterKey: "civil_services",
    relatedResumeSlug: "software-engineer",
    relatedResumeLabel: "ATS Resume Guide",
    aeoDirectSummary:
      "Civil Services situational and policy MCQs balance legal accountability with citizen welfare: using documented provisional powers during medical emergencies, tightening repo/CRR liquidity against demand-pull inflation, and allocating relief objectively.",
    keyConcepts: [
      { concept: "Administrative Integrity", takeaway: "Balance life-saving urgency with formal written memos rather than opaque shortcuts or rigid delay." },
      { concept: "Monetary Tightening", takeaway: "Raising the policy repo rate and absorbing liquidity cools overheating demand-pull inflation." },
    ],
    faqs: [
      {
        question: "How do Ethics case study MCQs help UPSC and Banking aspirants?",
        answer:
          "They train rapid identification of constitutional duty, impartiality, and documented accountability under high-pressure administrative dilemmas.",
      },
    ],
  },
];

export function getMCQFieldBySlug(slug: string): MCQFieldPageConfig | undefined {
  return MCQ_FIELD_PAGES.find((f) => f.slug === slug);
}

export function filterQuestionsForField(
  questions: MCQQuestion[],
  fieldConfig: MCQFieldPageConfig
): MCQQuestion[] {
  return questions.filter((q) => {
    if (fieldConfig.subRole) {
      return q.subRole === fieldConfig.subRole || (fieldConfig.subRole === "system_design" && q.category === "system_design");
    }
    if (fieldConfig.roleCategory && fieldConfig.roleCategory !== "all") {
      return q.roleCategory === fieldConfig.roleCategory;
    }
    return true;
  });
}
