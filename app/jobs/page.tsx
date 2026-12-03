import type { Metadata } from "next";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { JobsHubClient } from "@/components/jobs/JobsHubClient";
import { BLOG_POSTS } from "@/lib/blog";
import { JOBS_HUB_FAQS } from "@/lib/jobs";
import { Sparkles } from "lucide-react";

const APP_URL = "https://www.vayloai.online";

export const metadata: Metadata = {
  title: "Global AI & Remote Tech Jobs Hub (2026) — GenAI, Full-Stack & Hiring Blueprints",
  description:
    "Explore high-paying AI Engineer, Full-Stack, Data Analyst, Remote USD, and global/India tech hiring tracks. Match ATS keywords and apply smarter.",
  keywords: [
    "AI engineer jobs 2026",
    "GenAI engineer jobs",
    "global remote tech jobs",
    "remote USD software engineer jobs",
    "AI jobs India 2026",
    "fresher off campus tech jobs",
    "ATS resume for AI jobs",
    "VayloAI jobs hub",
  ],
  alternates: {
    canonical: `${APP_URL}/jobs`,
    languages: {
      en: `${APP_URL}/jobs`,
      "x-default": `${APP_URL}/jobs`,
    },
  },
  openGraph: {
    title: "VayloAI Global AI & Tech Jobs Hub — Hiring Tracks & ATS Keyword Match",
    description:
      "Browse high-demand AI, remote USD, and global tech career tracks with compensation benchmarks, ATS keywords, and startup job boards.",
    url: `${APP_URL}/jobs`,
    siteName: "VayloAI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VayloAI AI & Tech Jobs Hub (2026)",
    description:
      "AI, Remote USD, and India tech hiring tracks with exact ATS keywords and resume optimization.",
    creator: "@vayloai",
  },
};

export default function JobsHubPage() {
  const careerGuides = BLOG_POSTS.filter(
    (p) => p.category === "ai" || p.category === "jobs"
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "VayloAI AI & Tech Jobs Hub",
        url: `${APP_URL}/jobs`,
        description:
          "Curated AI, remote USD, and India tech hiring tracks with ATS keyword checklists and resume guides.",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
          { "@type": "ListItem", position: 2, name: "AI & Tech Jobs", item: `${APP_URL}/jobs` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: JOBS_HUB_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />
      <main className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-14">
          <JobsHubClient careerGuides={careerGuides} />

          {/* FAQs */}
          <section className="pt-8 border-t border-border space-y-6 max-w-4xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> AI &amp; Tech Job Application FAQs
            </h2>
            <div className="space-y-4">
              {JOBS_HUB_FAQS.map((faq, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-surface border border-border space-y-2">
                  <h3 className="font-semibold text-text-primary text-sm sm:text-base">
                    {faq.question}
                  </h3>
                  <p className="text-text-secondary text-xs sm:text-sm leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
