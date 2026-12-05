import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Target, Compass, Mail, ShieldCheck } from "lucide-react";

const APP_URL = "https://www.vayloai.online";

export const metadata: Metadata = {
  title: "About VayloAI — Our Mission & Story",
  description: "Learn about VayloAI's mission to democratize career growth through AI. We help job seekers build ATS-optimized resumes, prepare for interviews, and accelerate their career.",
  alternates: { canonical: `${APP_URL}/about` },
  openGraph: {
    title: "About VayloAI — Our Mission & Story",
    description: "Learn about VayloAI's mission to democratize career growth through AI.",
    url: `${APP_URL}/about`,
    siteName: "VayloAI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About VayloAI — Our Mission & Story",
    description: "Learn about VayloAI's mission to democratize career growth through AI.",
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-4xl mx-auto py-10 px-6 space-y-12">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <Badge variant="default" className="gap-1.5 px-3 py-1 text-xs">
              <Sparkles className="w-3.5 h-3.5" /> Our Mission
            </Badge>
            <h1 className="text-4xl font-extrabold text-text-primary tracking-tight">
              Democratizing Career Growth through AI
            </h1>
            <p className="text-text-secondary text-sm leading-relaxed">
              VayloAI was founded by <strong>Diwanshu</strong> in India with a clear vision: to give students, freshers, and experienced engineers transparent ATS scoring, interview prep, and career intelligence.
            </p>
            <p className="text-text-secondary text-xs mt-2">
              <em>Note: VayloAI (vayloai.online) is an independent AI career &amp; resume optimization platform — not affiliated with vaylo.ai or vayloaisolutions.com.</em>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3 bg-surface border border-border p-6 rounded-xl">
              <div className="p-3 bg-accent/10 rounded-xl w-fit text-accent">
                <Target className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-text-primary">Our Vision</h2>
              <p className="text-text-secondary text-xs leading-relaxed">
                We aim to rebuild the bridge between job seekers and employers, turning ATS screening from a black box into actionable skill and resume improvements.
              </p>
            </div>

            <div className="space-y-3 bg-surface border border-border p-6 rounded-xl">
              <div className="p-3 bg-success/10 rounded-xl w-fit text-success">
                <Compass className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-text-primary">Our Platform</h2>
              <p className="text-text-secondary text-xs leading-relaxed">
                Beyond our free ATS Checker and Resume Builder, VayloAI publishes practical{" "}
                <Link href="/blog" className="text-accent hover:underline">AI &amp; Technical Interview Guides</Link>,{" "}
                <Link href="/jobs" className="text-accent hover:underline">AI &amp; Tech Jobs Hiring Tracks</Link>, and role-specific ATS blueprints.
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-surface border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-accent" /> Transparency &amp; Founder Support
              </h2>
              <p className="text-xs text-text-secondary">
                Questions about VayloAI, partnerships, or editorial corrections? Email founder{" "}
                <a href="mailto:diwanshu200419@gmail.com" className="text-accent font-semibold hover:underline break-all">
                  diwanshu200419@gmail.com
                </a>{" "}
                or send a direct inquiry on our contact page.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent/90 transition-colors shrink-0"
            >
              <Mail className="w-3.5 h-3.5" /> Contact VayloAI
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
