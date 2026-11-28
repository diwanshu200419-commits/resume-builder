// app/(marketing)/ai-resume-generator/page.tsx
//
// VayloAI — "Make a Resume for Any Field" landing page
// SEO target: "resume for [field]", "resume maker for [role]", "AI resume generator"
// Structured data: SoftwareApplication + FAQPage + HowTo for featured snippets

import { Suspense } from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { AiResumeGeneratorClient } from "@/components/resume-generator/AiResumeGeneratorClient";

export const metadata: Metadata = {
  title: "AI Resume Generator for Any Job Field 2026 — Free | VayloAI",
  description:
    "Generate a professional, ATS-optimised resume for ANY career field in 10 seconds. Type your job role — Software Engineer, Doctor, Teacher, Chef, Marketing Manager — and get a complete resume template with real keywords, action bullets, and formatting tips. Free to try.",
  keywords: [
    "AI resume generator",
    "resume maker for any job",
    "free resume builder online",
    "resume for software engineer",
    "resume for doctor",
    "resume for teacher",
    "resume for marketing manager",
    "ATS resume generator",
    "resume template by field",
    "resume builder India",
    "make a resume free",
    "resume generator 2026",
  ],
  alternates: {
    canonical: "https://www.vayloai.online/ai-resume-generator",
  },
  openGraph: {
    title: "AI Resume Generator for Any Job Field 2026 — Free | VayloAI",
    description:
      "Type any job role and get a complete, ATS-optimised resume template in 10 seconds. Used by 10,000+ job seekers across India.",
    url: "https://www.vayloai.online/ai-resume-generator",
    siteName: "VayloAI",
    type: "website",
    images: [{ url: "https://www.vayloai.online/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Resume Generator for Any Field — Free | VayloAI",
    description: "Type your role, get your resume in 10 seconds. Free ATS-optimised templates for every career field.",
    creator: "@vayloai",
  },
};

const POPULAR_ROLES = [
  "Software Engineer", "Data Scientist", "Product Manager", "Marketing Manager",
  "Financial Analyst", "Doctor (MBBS)", "Teacher", "Civil Engineer",
  "Graphic Designer", "HR Manager", "Business Analyst", "Nurse",
  "Sales Executive", "Chef", "Mechanical Engineer", "Content Writer",
  "DevOps Engineer", "Cybersecurity Analyst", "UI/UX Designer", "Accountant",
  "Law Graduate", "Electrical Engineer", "Supply Chain Manager", "Operations Manager",
];

export default function AiResumeGeneratorPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "VayloAI Resume Generator",
        "applicationCategory": "BusinessApplication",
        "operatingSystem": "Web",
        "url": "https://www.vayloai.online/ai-resume-generator",
        "description": "AI-powered resume generator that creates ATS-optimised resume templates for any career field in seconds.",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" },
        "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.9", "reviewCount": "1480" },
        "featureList": [
          "AI-generated resume templates for 100+ career fields",
          "Real ATS keyword injection",
          "Google X-Y-Z bullet formulas",
          "Role-specific tips and structure",
          "Free to generate, upgrade to download",
        ],
      },
      {
        "@type": "HowTo",
        "name": "How to Generate a Resume for Any Field Using VayloAI",
        "totalTime": "PT1M",
        "step": [
          { "@type": "HowToStep", "position": 1, "name": "Type Your Role", "text": "Enter any job title or career field in the search box — Software Engineer, Doctor, Teacher, Chef, or any other role." },
          { "@type": "HowToStep", "position": 2, "name": "AI Generates Your Resume", "text": "VayloAI's AI engine creates a complete resume template with professional summary, work experience bullets, ATS keywords, and role-specific tips in under 10 seconds." },
          { "@type": "HowToStep", "position": 3, "name": "Customise & Download", "text": "Fill in your real details in the interactive builder, run an ATS score check, and download your final PDF — watermark-free on Pro." },
        ],
      },
      {
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Can VayloAI generate a resume for any job field?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. VayloAI's AI can generate a resume template for any career field — from Software Engineering and Data Science to Medicine, Teaching, Culinary Arts, Law, Engineering, Marketing, and more. Simply type your role and the AI creates a complete, ATS-optimised template in seconds.",
            },
          },
          {
            "@type": "Question",
            "name": "Is the AI resume generator free?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes, generating the resume template is completely free. You can view the full AI-generated template, keywords, and tips at no cost. Downloading as a watermark-free PDF or DOCX requires a Pro plan (₹99/month).",
            },
          },
          {
            "@type": "Question",
            "name": "Will the AI-generated resume pass ATS filters?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "VayloAI's templates are specifically designed to pass Applicant Tracking Systems (ATS) used by 98% of large companies. They include real keyword density, single-column ATS-safe formatting, and Google X-Y-Z action bullet formulas. After generating, you can run a free ATS score check to verify compatibility with any specific job description.",
            },
          },
          {
            "@type": "Question",
            "name": "How is VayloAI different from other resume builders?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "VayloAI generates role-specific content using Google Gemini AI — not generic templates. Each resume includes real ATS keywords sourced from live job postings, anti-fabrication guardrails (we never invent experience you don't have), and an integrated ATS score checker to verify your resume before you apply.",
            },
          },
          {
            "@type": "Question",
            "name": "Can I use this for a fresher resume?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Absolutely. When generating your template, select 'Fresher' as your seniority level. The AI will generate an entry-level resume structure emphasising academic projects, internships, skills, and certifications — with a format optimised for campus placement and fresher hiring portals in India.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background pt-20 pb-20">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Hero */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 text-center pt-10 pb-12">
          <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 text-sm font-medium text-accent mb-6">
            <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
            Powered by Google Gemini AI
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-text-primary tracking-tight leading-tight mb-5">
            AI Resume Generator<br />
            <span className="text-accent">for Every Career Field</span>
          </h1>
          <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto mb-3">
            Enter any job role — <strong>Software Engineer, Doctor, Teacher, Chef, CA, Civil Engineer</strong> — and input your actual details or rough notes. Our Claude-grade AI crafts an articulate, human-friendly, 100% ATS-optimized resume in seconds.
          </p>
          <p className="text-sm text-text-secondary/70">
            Zero robotic buzzwords. Authentic impact. Free to generate and preview without sign-up.
          </p>
        </section>

        {/* Interactive Generator */}
        <Suspense fallback={<div className="max-w-4xl mx-auto px-4 py-12 text-center text-text-secondary">Loading AI Generator...</div>}>
          <AiResumeGeneratorClient popularRoles={POPULAR_ROLES} />
        </Suspense>

        {/* How it works */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 mt-20">
          <h2 className="text-3xl font-bold text-text-primary text-center mb-12">
            How it Works — 3 Steps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: "1", title: "Enter Your Role & Details", desc: "Type your target role and share your real experience, projects, or rough notes. You can also paste a target Job Description to match keywords." },
              { step: "2", title: "Claude-Grade AI Synthesis", desc: "Our AI crafts an executive, human-friendly resume without robotic clichés. Bullets are transformed into measurable, action-driven achievements." },
              { step: "3", title: "Open in Builder & Export", desc: "Open directly in our interactive resume builder, fine-tune any section, run real-time ATS checks, and export to unwatermarked PDF or DOCX." },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-2">{s.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Popular roles grid */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 mt-20">
          <h2 className="text-3xl font-bold text-text-primary text-center mb-4">
            Popular Resume Fields
          </h2>
          <p className="text-center text-text-secondary mb-10 text-sm">
            Click any role below to instantly generate its resume template
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            {POPULAR_ROLES.map((role) => (
              <a
                key={role}
                href={`/ai-resume-generator?role=${encodeURIComponent(role)}`}
                className="px-4 py-2 bg-surface border border-border rounded-full text-sm font-medium text-text-primary hover:border-accent hover:text-accent transition-colors"
              >
                {role}
              </a>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 mt-20">
          <h2 className="text-3xl font-bold text-text-primary text-center mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            {[
              { q: "Can VayloAI generate a resume for any job field?", a: "Yes. VayloAI's AI can generate a resume template for any career field — from Software Engineering and Data Science to Medicine, Teaching, Culinary Arts, Law, and more. Simply type your role." },
              { q: "Is the AI resume generator free?", a: "Generating the resume template is completely free. Viewing the full AI-generated template, keywords, and tips costs nothing. Downloading a watermark-free PDF or DOCX requires a Pro plan (₹99/month)." },
              { q: "Will the AI-generated resume pass ATS filters?", a: "VayloAI templates are specifically designed to pass ATS used by 98% of large companies. They include real keyword density, ATS-safe single-column formatting, and Google X-Y-Z action bullet formulas. After generating, run a free ATS score check at /free-ats-resume-checker." },
              { q: "How is this different from other resume builders?", a: "VayloAI generates role-specific content using Google Gemini AI — not generic templates. Each resume includes real ATS keywords sourced from live job postings, anti-fabrication guardrails, and an integrated ATS score checker." },
              { q: "Can I use this for a fresher resume?", a: "Yes. Select 'Fresher' as your seniority level. The AI generates an entry-level resume structure emphasising academic projects, internships, skills, and certifications — optimised for campus placement and fresher hiring portals in India." },
            ].map((faq, i) => (
              <details key={i} className="group bg-surface border border-border rounded-xl px-6 py-4">
                <summary className="flex justify-between items-center cursor-pointer font-semibold text-text-primary text-base list-none">
                  {faq.q}
                  <span className="ml-4 text-accent group-open:rotate-45 transition-transform text-2xl leading-none">+</span>
                </summary>
                <p className="mt-3 text-text-secondary text-sm leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 mt-20 text-center">
          <div className="bg-gradient-to-br from-accent/10 via-background to-accent/5 border border-accent/20 rounded-2xl p-10">
            <h2 className="text-3xl font-bold text-text-primary mb-4">
              Ready to Build Your Resume?
            </h2>
            <p className="text-text-secondary mb-8 text-base">
              Generate your ATS resume in 10 seconds, then check your score for free.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="#generator"
                className="inline-flex items-center justify-center px-8 py-3 bg-accent text-white font-bold rounded-xl hover:bg-accent/90 transition-colors"
              >
                Generate My Resume Free
              </a>
              <a
                href="/free-ats-resume-checker"
                className="inline-flex items-center justify-center px-8 py-3 border border-border text-text-primary font-semibold rounded-xl hover:border-accent hover:text-accent transition-colors"
              >
                Check My ATS Score
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
