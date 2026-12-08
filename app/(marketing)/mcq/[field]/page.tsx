import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { MCQInteractiveQuiz } from "@/components/marketing/MCQInteractiveQuiz";
import { MCQ_QUESTION_BANK } from "@/lib/interview/mcq-bank";
import {
  MCQ_FIELD_PAGES,
  getMCQFieldBySlug,
  filterQuestionsForField,
} from "@/lib/interview/mcq-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  ChevronRight,
  CheckCircle2,
  BookOpen,
  FileCheck2,
  ArrowRight,
  Brain,
} from "lucide-react";

export function generateStaticParams() {
  return MCQ_FIELD_PAGES.map((f) => ({ field: f.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { field: string };
}): Promise<Metadata> {
  const cfg = getMCQFieldBySlug(params.field);
  if (!cfg) {
    return {
      title: "MCQ Practice Hub | VayloAI",
    };
  }

  const canonicalUrl = `https://www.vayloai.online/mcq/${cfg.slug}`;
  return {
    title: cfg.metaTitle,
    description: cfg.metaDescription,
    keywords: cfg.keywords,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: cfg.metaTitle,
      description: cfg.metaDescription,
      url: canonicalUrl,
      siteName: "VayloAI",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: cfg.metaTitle,
      description: cfg.metaDescription,
    },
  };
}

export default function FieldMCQPage({ params }: { params: { field: string } }) {
  const cfg = getMCQFieldBySlug(params.field);
  if (!cfg) notFound();

  const fieldQuestions = filterQuestionsForField(MCQ_QUESTION_BANK, cfg);
  const quizQuestions = fieldQuestions.length > 0 ? fieldQuestions : MCQ_QUESTION_BANK;
  const canonicalUrl = `https://www.vayloai.online/mcq/${cfg.slug}`;

  const jsonLdQuiz = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name: cfg.title,
    description: cfg.metaDescription,
    url: canonicalUrl,
    educationalLevel: "Intermediate to Advanced",
    about: {
      "@type": "Thing",
      name: cfg.shortLabel,
    },
    hasPart: quizQuestions.slice(0, 10).map((q) => ({
      "@type": "Question",
      name: q.scenario,
      text: q.scenario,
      suggestedAnswer: q.options.map((opt, i) => ({
        "@type": "Answer",
        position: i + 1,
        text: opt,
        comment: i === q.correctIndex ? q.explanation : "Incorrect",
      })),
      acceptedAnswer: {
        "@type": "Answer",
        position: q.correctIndex + 1,
        text: q.options[q.correctIndex],
        comment: q.explanation,
      },
    })),
  };

  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: cfg.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const jsonLdBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.vayloai.online" },
      { "@type": "ListItem", position: 2, name: "All MCQ Assessments", item: "https://www.vayloai.online/technical-interview-mcq" },
      { "@type": "ListItem", position: 3, name: cfg.title, item: canonicalUrl },
    ],
  };

  const jsonLdLearning = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: cfg.title,
    description: cfg.aeoDirectSummary,
    url: canonicalUrl,
    isAccessibleForFree: true,
    learningResourceType: "Practice Assessment Quiz",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["#aeo-direct-answer", "h1"],
    },
  };

  const relatedFields = MCQ_FIELD_PAGES.filter((f) => f.slug !== cfg.slug).slice(0, 8);

  return (
    <div className="min-h-screen bg-background text-text-primary selection:bg-accent selection:text-white">
      <Navbar />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdQuiz) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFaq) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdLearning) }} />

      <main className="pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Breadcrumbs */}
          <nav className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
            <Link href="/" className="hover:text-text-primary transition-colors">Home</Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/technical-interview-mcq" className="hover:text-text-primary transition-colors">MCQ Hub</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-text-primary font-medium">{cfg.shortLabel} MCQs</span>
          </nav>

          {/* Hero */}
          <div className="text-center max-w-3xl mx-auto space-y-5">
            <Badge className="bg-accent/15 text-accent border-accent/30 px-3.5 py-1 text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5 mr-1" /> {cfg.heroBadge} · Adaptive Engine
            </Badge>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-text-primary leading-tight">
              {cfg.headline}
            </h1>

            <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
              {cfg.intro}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-5 pt-1 text-xs text-text-muted">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {quizQuestions.length} Verified Scenarios
              </span>
              <span className="flex items-center gap-1.5">
                <Brain className="w-4 h-4 text-accent" /> IRT Adaptive Difficulty
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> 100% Free &amp; Instant Explanations
              </span>
            </div>
          </div>

          {/* AEO / GEO Direct Answer Box */}
          <section
            id="aeo-direct-answer"
            className="p-6 rounded-2xl bg-surface border border-border shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
              <BookOpen className="w-4 h-4" /> Executive Concept Brief ({cfg.shortLabel})
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">{cfg.aeoDirectSummary}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              {cfg.keyConcepts.map((kc) => (
                <div key={kc.concept} className="p-3.5 rounded-xl bg-surface-elevated border border-border space-y-1">
                  <div className="text-xs font-bold text-text-primary">{kc.concept}</div>
                  <p className="text-xs text-text-secondary leading-relaxed">{kc.takeaway}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Scoped Interactive Quiz Engine */}
          <section aria-label={`${cfg.title} Simulator`}>
            <MCQInteractiveQuiz
              questions={MCQ_QUESTION_BANK}
              initialCategory={cfg.filterKey}
              hideCategoryBar={false}
              fieldLabel={cfg.shortLabel}
            />
          </section>

          {/* FAQs */}
          <section className="pt-8 border-t border-border space-y-6">
            <h2 className="text-2xl font-bold text-text-primary text-center">
              Frequently Asked Questions — {cfg.shortLabel} Assessments
            </h2>
            <div className="max-w-3xl mx-auto space-y-4">
              {cfg.faqs.map((faq) => (
                <div key={faq.question} className="p-5 rounded-xl border border-border bg-surface space-y-2">
                  <h3 className="font-semibold text-sm sm:text-base text-text-primary">{faq.question}</h3>
                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Cross-Linking for SEO Hub Authority */}
          <section className="pt-8 border-t border-border space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-text-primary">Explore Other Field MCQ Quizzes</h2>
              <Link href={`/resume/${cfg.relatedResumeSlug}`} className="text-xs font-semibold text-accent hover:underline flex items-center gap-1">
                {cfg.relatedResumeLabel} <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/technical-interview-mcq">
                <span className="px-3 py-1.5 rounded-xl bg-accent/10 border border-accent/30 text-accent text-xs font-bold inline-block">
                  All Fields Hub
                </span>
              </Link>
              {relatedFields.map((rf) => (
                <Link key={rf.slug} href={`/mcq/${rf.slug}`}>
                  <span className="px-3 py-1.5 rounded-xl bg-surface border border-border hover:border-accent/40 text-text-secondary hover:text-text-primary text-xs font-medium inline-block transition-colors">
                    {rf.shortLabel} MCQs
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Conversion CTA */}
          <div className="p-7 rounded-3xl bg-surface border border-border shadow-md flex flex-col md:flex-row items-center justify-between gap-5">
            <div className="space-y-1 text-center md:text-left">
              <h3 className="text-lg font-bold text-text-primary">Ready to pass the ATS shortlist for {cfg.shortLabel} roles?</h3>
              <p className="text-xs sm:text-sm text-text-secondary">
                Check how your resume scores against live job descriptions in seconds—free with VayloAI.
              </p>
            </div>
            <Link href="/free-ats-resume-checker" className="shrink-0">
              <Button className="bg-accent hover:bg-accent-hover text-white font-bold gap-2">
                <FileCheck2 className="w-4 h-4" /> Free ATS Check
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
