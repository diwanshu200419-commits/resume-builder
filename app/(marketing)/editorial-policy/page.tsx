import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { ArrowLeft, CheckCircle2, Mail, ShieldCheck } from "lucide-react";

const APP_URL = "https://www.vayloai.online";

export const metadata: Metadata = {
  title: "Editorial Policy & Review Standards — VayloAI",
  description:
    "How VayloAI researches, verifies, updates, and separates editorial content from affiliate partnerships and advertising.",
  alternates: { canonical: `${APP_URL}/editorial-policy` },
  openGraph: {
    title: "Editorial Policy — VayloAI",
    description:
      "Editorial independence, accuracy standards, corrections policy, and monetization transparency at VayloAI.",
    url: `${APP_URL}/editorial-policy`,
    siteName: "VayloAI",
    type: "website",
  },
};

export default function EditorialPolicyPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 text-text-primary">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Publication
          </Link>

          <div className="border-b border-border pb-6 space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Editorial Policy &amp; Standards
            </h1>
            <p className="text-xs text-text-muted">
              VayloAI Publication · Last Updated: December 2, 2026
            </p>
          </div>

          <div className="space-y-6 text-xs sm:text-sm text-text-secondary leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-accent" /> 1. Editorial Independence
              </h2>
              <p>
                VayloAI publishes guides on AI tools, software engineering, technology systems, comparisons, and career tutorials. Editorial conclusions and technical evaluations are written independently and are never sold to sponsors or software vendors.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> 2. Verification &amp; Fact-Checking
              </h2>
              <p>
                Technical benchmarks, architectural patterns, and resume/ATS guidance are reviewed against official documentation and deterministic testing before publication. We do not publish fabricated user ratings, synthetic author personas, or invented traffic figures.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text-primary">3. Updates &amp; Corrections</h2>
              <p>
                Software and AI tooling evolve rapidly. When significant updates occur, we revise affected articles and display an updated timestamp. To report a technical inaccuracy or request a correction, email{" "}
                <a href="mailto:diwanshu200419@gmail.com" className="text-accent hover:underline font-semibold">
                  diwanshu200419@gmail.com
                </a>.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-text-primary">4. Advertising &amp; Affiliate Transparency</h2>
              <p>
                VayloAI is funded by SaaS subscriptions, optional advertising (Google AdSense when active), and clearly marked partner links. Partner commissions never alter our technical rankings or editorial recommendations. See our{" "}
                <Link href="/privacy" className="text-accent hover:underline">
                  Privacy Policy
                </Link>{" "}
                for cookie and ad disclosures.
              </p>
            </section>

            <section className="pt-4 border-t border-border space-y-2">
              <h2 className="text-base font-bold text-text-primary">5. Editorial Contact</h2>
              <a href="mailto:diwanshu200419@gmail.com" className="inline-flex items-center gap-1.5 text-accent font-semibold hover:underline break-all">
                <Mail className="w-4 h-4 shrink-0" /> diwanshu200419@gmail.com
              </a>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
