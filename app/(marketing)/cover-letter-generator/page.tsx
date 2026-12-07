import { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, ArrowRight, CheckCircle2, FileText, ShieldCheck } from "lucide-react";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://www.vayloai.online";

export const metadata: Metadata = {
  title: "AI Cover Letter Generator India | Free & Fast — VayloAI",
  description: "Generate role-tailored cover letters matched to job descriptions in 30 seconds. Free AI cover letter generator for freshers and pros. Try VayloAI.",
  keywords: [
    "AI cover letter generator",
    "free cover letter generator India",
    "cover letter generator for freshers",
    "cover letter builder online",
    "tailored cover letter AI",
    "VayloAI"
  ],
  alternates: {
    canonical: `${APP_URL}/cover-letter-generator`,
  },
  openGraph: {
    title: "AI Cover Letter Generator India | Free & Fast — VayloAI",
    description: "Generate role-tailored cover letters matched to job descriptions in 30 seconds. Free AI cover letter generator for freshers and pros. Try VayloAI.",
    url: `${APP_URL}/cover-letter-generator`,
    siteName: "VayloAI",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Cover Letter Generator India | Free & Fast — VayloAI",
    description: "Generate role-tailored cover letters matched to job descriptions in 30 seconds. Free AI cover letter generator for freshers and pros. Try VayloAI.",
    creator: "@vayloai",
  },
};

export default function PublicCoverLetterPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "VayloAI Cover Letter Generator",
        "operatingSystem": "Web",
        "applicationCategory": "BusinessApplication",
        "url": `${APP_URL}/cover-letter-generator`,
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "INR" }
      }
    ]
  };

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col justify-between">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />

      <main className="flex-1 pt-28 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <span className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold rounded-full">
              Free AI Career Tool
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-text-primary">
              Free AI Cover Letter Generator
            </h1>
            <p className="text-text-secondary max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
              Create a personalized, job-specific cover letter tailored to your target company and role in under 15 seconds.
            </p>
          </div>

          <Card className="border-border bg-surface p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> How It Works
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-surface-elevated border border-border space-y-1">
                  <div className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-400 font-bold text-xs flex items-center justify-center">1</div>
                  <h4 className="text-xs font-bold text-text-primary">Paste Job Description</h4>
                  <p className="text-[11px] text-text-muted">Add the target company and role requirements.</p>
                </div>
                <div className="p-4 rounded-xl bg-surface-elevated border border-border space-y-1">
                  <div className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-400 font-bold text-xs flex items-center justify-center">2</div>
                  <h4 className="text-xs font-bold text-text-primary">Extract Key Facts</h4>
                  <p className="text-[11px] text-text-muted">AI pulls your key skills &amp; achievements.</p>
                </div>
                <div className="p-4 rounded-xl bg-surface-elevated border border-border space-y-1">
                  <div className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-400 font-bold text-xs flex items-center justify-center">3</div>
                  <h4 className="text-xs font-bold text-text-primary">Generate Letter</h4>
                  <p className="text-[11px] text-text-muted">Get a 100% truthful, tailored cover letter.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-border text-center space-y-4">
              <p className="text-xs text-text-secondary">Ready to create your tailored cover letter and check your ATS resume score?</p>
              <div className="flex flex-col sm:flex-row justify-center gap-3">
                <Link href="/free-ats-resume-checker">
                  <Button className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs h-11 px-8 rounded-xl gap-2">
                    Check Resume &amp; Cover Letter Free <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button variant="outline" className="w-full sm:w-auto border-border bg-surface-elevated hover:bg-surface text-text-primary text-xs h-11 px-6 rounded-xl">
                    Create Free Account
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
