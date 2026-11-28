"use client";

import { HelpCircle, ChevronDown } from "lucide-react";

export const FAQS = [
  {
    question: "What is an ATS resume score and what score is needed to get shortlisted?",
    answer:
      "An ATS (Applicant Tracking System) score measures how closely your resume matches a target job description. Most recruitment platforms (such as Workday, Greenhouse, Taleo, and Naukri.com) automatically filter out resumes scoring below 75-80%. VayloAI evaluates your resume on an explainable 100-point scale across keyword density, experience alignment, formatting safety, and quantified impact.",
  },
  {
    question: "How is VayloAI optimized for Indian job portals like Naukri, Foundit, and LinkedIn?",
    answer:
      "Many international resume builders use multi-column designs and graphics that break Indian recruitment parsers. VayloAI generates single-column, clean semantic resumes tested specifically against the parsing engines used by Naukri.com, LinkedIn India, and top service and product companies (TCS, Infosys, Wipro, and high-growth startups).",
  },
  {
    question: "Can freshers and students with no formal experience pass ATS screening?",
    answer:
      "Yes. Freshers can pass ATS screening by showcasing academic capstone projects, coding profiles (LeetCode, GitHub, HackerRank), technical hackathons, and certifications. VayloAI formats your college achievements into structured, quantified bullet points that ATS algorithms rank favorably.",
  },
  {
    question: "Is VayloAI's ATS resume checker completely free to use?",
    answer:
      "Yes, 100%. You can upload your PDF or DOCX resume and receive an instant ATS score, keyword gap analysis, and formatting suggestions for free without needing a credit card.",
  },
  {
    question: "How does the AI Career Copilot optimize resume bullets using the Google X-Y-Z formula?",
    answer:
      "Google's proven resume formula states: 'Accomplished [X], as measured by [Y], by doing [Z]'. VayloAI's AI engine detects weak, passive job descriptions and refines them into actionable, metrics-driven bullets that highlight your real impact to human recruiters and AI filters.",
  },
  {
    question: "Is my personal data and resume content secure on VayloAI?",
    answer:
      "Yes. All uploaded files and parsed text are protected with enterprise-grade encryption and multi-tenant Row Level Security (RLS) on Supabase. We never sell your resume data, share it with third parties, or use it to train public models.",
  },
];

export function FAQSection() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <section id="faq" className="py-20 px-4 bg-surface/40 border-t border-border">
      {/* Schema.org FAQPage for AEO & Google Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold mb-3">
            <HelpCircle className="w-4 h-4" />
            Frequently Asked Questions
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-text-primary tracking-tight">
            Everything You Need to Know About ATS & VayloAI
          </h2>
          <p className="text-text-secondary text-sm sm:text-base mt-2 max-w-xl mx-auto">
            Clear, authoritative answers to help you beat automated filters and land interview calls.
          </p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <details
              key={idx}
              className="group bg-surface rounded-xl border border-border overflow-hidden transition-all duration-200 open:shadow-md open:border-accent/30"
            >
              <summary className="flex items-center justify-between p-5 text-sm sm:text-base font-semibold text-text-primary cursor-pointer list-none select-none hover:text-accent transition-colors">
                <span className="pr-4">{faq.question}</span>
                <ChevronDown className="w-4 h-4 text-text-muted shrink-0 transition-transform duration-200 group-open:rotate-180 group-open:text-accent" />
              </summary>
              <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-text-secondary leading-relaxed border-t border-border/40 mt-1">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
