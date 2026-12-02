import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { ArrowLeft, Clock, Globe2, Mail, MapPin, ShieldCheck } from "lucide-react";

const APP_URL = "https://www.vayloai.online";

export const metadata: Metadata = {
  title: "Contact Us — VayloAI Support & Editorial Team",
  description:
    "Contact VayloAI for customer support, billing inquiries, privacy requests, editorial feedback, or partnership opportunities.",
  alternates: { canonical: `${APP_URL}/contact` },
  openGraph: {
    title: "Contact VayloAI — Support & Partnerships",
    description: "Reach VayloAI support at support@vayloai.online.",
    url: `${APP_URL}/contact`,
    siteName: "VayloAI",
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 text-text-primary">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>

          <div className="border-b border-border pb-6 space-y-2">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Contact VayloAI</h1>
            <p className="text-sm text-text-secondary">
              Questions about ATS checks, subscriptions, editorial guides, or partnerships? We respond within 24 business hours.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-surface border border-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                <Mail className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold">Support &amp; Partnerships Email</h2>
              <p className="text-xs text-text-secondary leading-relaxed">
                For account support, refund requests, privacy inquiries, or sponsored job/AI partnerships:
              </p>
              <a
                href="mailto:support@vayloai.online"
                className="inline-block text-sm font-bold text-indigo-400 hover:underline"
              >
                support@vayloai.online
              </a>
            </div>

            <div className="p-6 rounded-2xl bg-surface border border-border space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold">Support Hours &amp; Location</h2>
              <ul className="space-y-2 text-xs text-text-secondary">
                <li className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-accent" /> Operated from India (Serving India &amp; Global Remote Candidates)
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-accent" /> Monday – Saturday, 10:00 AM – 7:00 PM IST
                </li>
                <li className="flex items-center gap-2">
                  <Globe2 className="w-3.5 h-3.5 text-accent" /> Website: https://www.vayloai.online
                </li>
              </ul>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-surface border border-border space-y-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Helpful Policy &amp; Resource Links
            </h2>
            <div className="flex flex-wrap gap-4 text-xs font-medium text-indigo-400">
              <Link href="/about" className="hover:underline">About VayloAI</Link>
              <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
              <Link href="/terms" className="hover:underline">Terms &amp; Conditions</Link>
              <Link href="/refund" className="hover:underline">Refund &amp; Cancellation</Link>
              <Link href="/blog" className="hover:underline">AI &amp; Career Blog</Link>
              <Link href="/jobs" className="hover:underline">AI &amp; Tech Jobs Hub</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
