import { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/shared/Navbar';
import { Footer } from '@/components/shared/Footer';
import { MCQInteractiveQuiz } from '@/components/marketing/MCQInteractiveQuiz';
import { MCQ_QUESTION_BANK } from '@/lib/interview/mcq-bank';
import { MCQ_FIELD_PAGES } from '@/lib/interview/mcq-fields';
import {
  Sparkles,
  CheckCircle2,
  BookOpen,
  Code2,
  Cpu,
  ArrowRight,
  Layers,
  Zap,
  FileCheck2,
  ChevronRight,
  Brain,
  Globe,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const metadata: Metadata = {
  title: 'Technical & Career Interview MCQ Practice 2026 — Adaptive Quiz Across All Fields',
  description: 'Free adaptive MCQ interview practice across 15+ fields: Frontend, Backend, System Design, DevOps, QA, Data & AI, Finance/CA, Medical/Nursing, Core Engineering, Legal, Marketing, Sales, HR & Civil Services.',
  alternates: {
    canonical: 'https://www.vayloai.online/technical-interview-mcq',
  },
  openGraph: {
    title: 'Technical & Multi-Field Interview MCQ Practice 2026 — Adaptive Quiz | VayloAI',
    description: 'Practice scenario-based technical & professional interview MCQs with IRT adaptive difficulty, timed mock tests, and detailed explanations across every industry.',
    url: 'https://www.vayloai.online/technical-interview-mcq',
    siteName: 'VayloAI',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Technical & Career Interview MCQ Practice 2026 — Every Field Covered',
    description: 'Free adaptive scenario MCQs with instant explanations across Software Engineering, Data/AI, Finance/CA, Healthcare, Core Engineering, Legal, Sales, HR & UPSC.',
  },
  keywords: [
    'technical interview mcq',
    'multi field interview mcqs',
    'full stack interview questions mcq',
    'react mcq questions and answers',
    'backend sql interview mcqs with explanation',
    'system design mcq quiz',
    'finance ca valuation interview mcq',
    'healthcare nursing clinical mcq',
    'civil mechanical electrical engineering mcq',
    'campus placement technical mcqs 2026',
    'adaptive mcq interview simulator',
    'VayloAI technical mcq',
  ],
};

export default function TechnicalMCQPage() {
  // Sample diverse cross-field items for Quiz JSON-LD
  const schemaSampleQuestions = [
    ...MCQ_QUESTION_BANK.slice(0, 6),
    ...MCQ_QUESTION_BANK.filter((q) => q.roleCategory !== "software_engineering").slice(0, 8),
  ];

  // Schema.org Quiz structured data for rich snippets in Google Search
  const jsonLdQuiz = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    "name": "Technical & Multi-Field Career Interview MCQ Practice Quiz 2026",
    "description": "Adaptive scenario-based multiple choice questions spanning Software Engineering, Data/AI, Finance/CA, Healthcare, Core Engineering, Product, Marketing, Sales, HR, Legal, Education, and Civil Services.",
    "educationalLevel": "Intermediate to Advanced",
    "about": {
      "@type": "Thing",
      "name": "Technical & Professional Job Interview Assessments"
    },
    "hasPart": schemaSampleQuestions.map((q) => ({
      "@type": "Question",
      "name": q.scenario,
      "text": q.scenario,
      "suggestedAnswer": q.options.map((opt, i) => ({
        "@type": "Answer",
        "position": i + 1,
        "text": opt,
        "comment": i === q.correctIndex ? q.explanation : "Incorrect"
      })),
      "acceptedAnswer": {
        "@type": "Answer",
        "position": q.correctIndex + 1,
        "text": q.options[q.correctIndex],
        "comment": q.explanation
      }
    }))
  };

  const jsonLdLearning = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    "name": "VayloAI Adaptive Interview MCQ Simulator",
    "description": "Free interactive multiple-choice assessment engine covering 15+ technical and non-technical career tracks with IRT-lite adaptive difficulty.",
    "url": "https://www.vayloai.online/technical-interview-mcq",
    "isAccessibleForFree": true,
    "learningResourceType": "Adaptive Practice Assessment",
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["#aeo-mcq-summary", "h1"]
    }
  };

  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What topics are covered in VayloAI Technical & Career Interview MCQs?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "The question bank covers Software Engineering (React, Next.js, Node.js, PostgreSQL, Redis, System Design, DevOps, QA Testing, Core CS), Data & AI, Product Management, Finance & CA (DCF/FCFF, IFRS 15/Ind AS 115, Audit NRV), Healthcare (Sepsis Bundle, SBAR, ICH-GCP), Core Engineering (Civil Concrete, GD&T, LOTO Electrical Safety), Marketing/GEO, B2B Sales (MEDDPICC, NRR), HR, Operations/Six Sigma, UI/UX Design, Legal, Consulting, Education, and Civil Services."
        }
      },
      {
        "@type": "Question",
        "name": "Are multiple choice questions used in real tech company hiring?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. Top tech companies, campus placement drives, and tech startups use timed online assessment (OA) MCQ rounds on platforms like HackerEarth, HackerRank, Mettl, and Codility before candidates reach coding rounds."
        }
      },
      {
        "@type": "Question",
        "name": "How does VayloAI help beyond MCQ test practice?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "VayloAI offers a complete career copilot: check your resume against job descriptions with our Free ATS Resume Checker, practice spoken behavioral answers with our AI STAR Voice Coach, and generate tailored cover letters."
        }
      },
      {
        "@type": "Question",
        "name": "Is this technical MCQ practice quiz free?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, this online technical interview practice quiz is 100% free with instant answer explanations and score calculation."
        }
      }
    ]
  };

  const jsonLdBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.vayloai.online"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Interview Preparation",
        "item": "https://www.vayloai.online/interview-preparation"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": "Technical MCQ Practice",
        "item": "https://www.vayloai.online/technical-interview-mcq"
      }
    ]
  };

  return (
    <div className="min-h-screen bg-background text-text-primary selection:bg-accent selection:text-white">
      <Navbar />

      {/* Structured Data Scripts */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdQuiz) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdLearning) }}
      />

      <main className="pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-text-muted">
            <Link href="/" className="hover:text-text-primary transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/interview-preparation" className="hover:text-text-primary transition-colors">Interview Preparation</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-text-primary font-medium">Technical &amp; All-Field MCQ Practice</span>
          </nav>

          {/* Hero Section */}
          <div className="text-center max-w-3xl mx-auto space-y-5">
            <Badge className="bg-accent/15 text-accent border-accent/30 px-3.5 py-1 text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 mr-1" /> 2026 Universal Screening Simulator · 15+ Career Fields
            </Badge>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-text-primary leading-tight">
              Technical &amp; Multi-Field <span className="text-accent">MCQ Practice</span> with Adaptive Scoring
            </h1>

            <p id="aeo-mcq-summary" className="text-base sm:text-lg text-text-secondary leading-relaxed">
              Test yourself on {MCQ_QUESTION_BANK.length}+ scenario-based interview MCQs across Software, Data &amp; AI, Finance/CA, Healthcare, Core Engineering, Product, Marketing, Sales, HR, Legal, Design &amp; Civil Services—powered by an IRT-lite adaptive difficulty engine.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-text-muted">
              <div className="flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-accent" /> Smart Adaptive Algorithm
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Timed Mock Exams &amp; Explanations
              </div>
              <div className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> 100% Free Worldwide Access
              </div>
            </div>
          </div>

          {/* Interactive Quiz Engine */}
          <section aria-label="Technical & Career MCQ Quiz Engine">
            <MCQInteractiveQuiz questions={MCQ_QUESTION_BANK} />
          </section>

          {/* Field-Specific MCQ Tracks (SEO / Internal Link Hub) */}
          <section className="pt-8 border-t border-border space-y-6">
            <div className="max-w-3xl space-y-2">
              <h2 className="text-2xl font-extrabold text-text-primary">
                Practice Interview MCQs by Career Field
              </h2>
              <p className="text-sm text-text-secondary">
                Open a dedicated field simulator with tailored concept briefs, adaptive practice tests, and exam cheat sheets.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {MCQ_FIELD_PAGES.map((field) => (
                <Link
                  key={field.slug}
                  href={`/mcq/${field.slug}`}
                  className="p-4 rounded-2xl bg-surface border border-border hover:border-accent/50 transition-all space-y-1.5 group shadow-sm"
                >
                  <div className="text-xs font-bold text-accent flex items-center justify-between">
                    <span>{field.shortLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="text-sm font-bold text-text-primary leading-snug">{field.title}</div>
                  <p className="text-[11px] text-text-muted line-clamp-2">{field.aeoDirectSummary}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* AEO / GEO Direct-Answer Comparison Matrix */}
          <section className="pt-8 border-t border-border space-y-4">
            <div className="max-w-3xl space-y-1">
              <h2 className="text-xl sm:text-2xl font-extrabold text-text-primary">
                What Hiring Assessments Test Across Every Field (Quick Reference)
              </h2>
              <p className="text-xs sm:text-sm text-text-secondary">
                Structured benchmark matrix summarizing high-frequency interview MCQ concepts and common distractor traps.
              </p>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-surface-elevated border-b border-border text-text-primary">
                  <tr>
                    <th className="p-3.5 font-bold">Career Field</th>
                    <th className="p-3.5 font-bold">Primary Screened Concepts</th>
                    <th className="p-3.5 font-bold">Common Assessment Trap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-text-secondary">
                  <tr>
                    <td className="p-3.5 font-semibold text-text-primary">Software &amp; Core CS</td>
                    <td className="p-3.5">RSC bundles, SQL composite indexes, Redis mutexes, CAP theorem, K8s probes</td>
                    <td className="p-3.5">Confusing Liveness vs Readiness or blocking Node event loop with CPU tasks</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-text-primary">Data Science &amp; AI</td>
                    <td className="p-3.5">SQL window functions, LEFT JOIN ON vs WHERE, PR-AUC, two-stage RAG</td>
                    <td className="p-3.5">Optimizing Accuracy on imbalanced classes or peeking early at A/B p-values</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-text-primary">Finance &amp; CA</td>
                    <td className="p-3.5">FCFF unlevered cash flow, IFRS 15 contract liabilities, IAS 2 NRV write-downs</td>
                    <td className="p-3.5">Recognizing upfront annual SaaS cash immediately instead of ratably</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-text-primary">Healthcare &amp; Clinical</td>
                    <td className="p-3.5">Surviving Sepsis 1-hour bundle, Dual-ID med safety, SBAR handoffs, ICH-GCP SAEs</td>
                    <td className="p-3.5">Delaying empiric antibiotics in septic shock for multi-hour lab cultures</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-text-primary">Core Engineering</td>
                    <td className="p-3.5">Concrete hydration &amp; compaction, GD&amp;T MMC bonus tolerance, LOTO Live-Dead-Live</td>
                    <td className="p-3.5">Trusting PLC software toggles instead of physical LOTO electrical isolation</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 font-semibold text-text-primary">PM, Growth, Sales, Legal &amp; HR</td>
                    <td className="p-3.5">RICE scoring, Gross-Margin LTV:CAC, NRR cohort math, DPA Processor vs Controller</td>
                    <td className="p-3.5">Including New Logos in NRR or shipping top-funnel wins that hurt D7 retention</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Comprehensive Educational Guide (SEO Pillar) */}
          <section className="pt-10 border-t border-border space-y-12">
            <div className="max-w-3xl mx-auto text-center space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-text-primary">
                How Technical MCQ Rounds Work in 2026 Tech Hiring
              </h2>
              <p className="text-sm text-text-secondary">
                Why modern recruiters and automated screening platforms rely on scenario-based multiple-choice assessments.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-surface border border-border space-y-3">
                <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                  <Code2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-text-primary">1. Conceptual Depth Over Syntax</h3>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  Top tier companies don&apos;t ask trivial definition questions. They test how concepts interact: Event Loop execution ordering, React re-render isolation, and asynchronous race condition management.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-surface border border-border space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-text-primary">2. Trade-Off Evaluation</h3>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  System design MCQs test whether you understand the cost of architectural decisions: CAP Theorem partition handling, Redis cache stampede mitigation, and SQL transaction isolation levels.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-surface border border-border space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-text-primary">3. Campus & SDE-1 Placement Cutoffs</h3>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  In mass campus placement tests (TCS Digital, Infosys, Wipro, Cognizant, Swiggy, Flipkart), candidates must clear 70-80% cutoffs in core CS (OS, DBMS, Computer Networks) before their code is evaluated.
                </p>
              </div>
            </div>

            {/* In-depth Advice Box */}
            <div className="p-8 rounded-2xl bg-surface-elevated/70 border border-border space-y-4">
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                <Zap className="w-5 h-5 text-accent" /> 3 Golden Rules for Scoring High on Technical MCQ Rounds
              </h3>
              <ul className="space-y-3 text-xs sm:text-sm text-text-secondary">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-accent shrink-0">Rule 1:</span>
                  <span><strong>Look for Extreme Distractors:</strong> Options claiming &quot;zero memory overhead&quot; or &quot;complete elimination of all database locks&quot; are almost universally incorrect in real engineering systems.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-accent shrink-0">Rule 2:</span>
                  <span><strong>Trace the Asynchronous Stack:</strong> When analyzing JavaScript or Python async code snippets, separate synchronous call stack items from microtasks (promises) and macrotasks (timers) on scratch paper.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-accent shrink-0">Rule 3:</span>
                  <span><strong>Align Resume Keywords with Assessed Topics:</strong> The exact same keywords tested in these MCQs (PostgreSQL Indexing, React Server Components, Redis Mutex) must appear inside your experience bullet points with quantified results.</span>
                </li>
              </ul>
            </div>
          </section>

          {/* Frequently Asked Questions (FAQ) Accordion */}
          <section className="pt-6 border-t border-border space-y-8">
            <div className="max-w-2xl mx-auto text-center space-y-2">
              <h2 className="text-2xl font-bold text-text-primary">Frequently Asked Questions</h2>
              <p className="text-xs sm:text-sm text-text-secondary">
                Everything you need to know about technical multiple choice assessments and interview preparation.
              </p>
            </div>

            <div className="max-w-3xl mx-auto space-y-4">
              <div className="p-5 rounded-xl border border-border bg-surface space-y-2">
                <h4 className="font-semibold text-sm sm:text-base text-text-primary">
                  What topics are covered in VayloAI Technical Interview MCQs?
                </h4>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  The bank covers React 18 & Next.js App Router, JavaScript Event Loop & Microtasks, TypeScript Discriminated Unions, Node.js Worker Threads, PostgreSQL Transaction Isolation Levels, Redis Cache Stampede prevention, CAP Theorem, Idempotency keys, Docker Multi-stage builds, Python Generators, Vector Search RAG, and Core Computer Science (OS Paging, DBMS B+ Trees, TCP/TLS handshakes).
                </p>
              </div>

              <div className="p-5 rounded-xl border border-border bg-surface space-y-2">
                <h4 className="font-semibold text-sm sm:text-base text-text-primary">
                  Are multiple choice questions used in real tech company hiring?
                </h4>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  Yes. Tech giants and startups alike use automated Online Assessments (OAs) on platforms such as HackerEarth, HackerRank, Mettl, and Codility as a cost-effective filter to assess baseline technical competence before scheduling expensive engineer-led live coding rounds.
                </p>
              </div>

              <div className="p-5 rounded-xl border border-border bg-surface space-y-2">
                <h4 className="font-semibold text-sm sm:text-base text-text-primary">
                  How can I prepare for behavioral and system design vocal rounds?
                </h4>
                <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                  MCQs build conceptual muscle memory, but live interview rounds require clear vocal communication. You can use VayloAI&apos;s <Link href="/interview-preparation" className="text-accent underline font-semibold">STAR Voice Interview Coach</Link> to practice speaking out loud with real-time AI feedback on filler words, tone, and technical clarity.
                </p>
              </div>
            </div>
          </section>

          {/* Sticky/Bottom CTA Strip */}
          <div className="p-8 rounded-3xl bg-surface border border-border shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 text-center md:text-left">
              <h3 className="text-xl font-bold text-text-primary">
                Are your technical skills visible to ATS resume scanners?
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary">
                Over 75% of candidate resumes are filtered out before reaching technical assessment rounds. Check your match rate in 30 seconds.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link href="/free-ats-resume-checker">
                <Button size="lg" className="bg-accent hover:bg-accent-hover text-white font-bold gap-2">
                  <FileCheck2 className="w-4 h-4" /> Check ATS Score Free
                </Button>
              </Link>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
