import Link from "next/link";
import { EDITORIAL_CATEGORY_LIST } from "@/lib/blog/categories";

export function EditorialFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50 text-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/blog" className="inline-block">
              <span className="text-lg font-black tracking-tight text-neutral-950">
                VAYLO <span className="font-semibold text-neutral-500">AI</span>
              </span>
            </Link>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Discover Better AI. Build Smarter.
            </p>
            <p className="text-xs text-neutral-600 leading-relaxed max-w-xs">
              An independent publication covering AI tools, software engineering, system architecture, objective comparisons, and career tutorials.
            </p>
          </div>

          {/* Publication Sections */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
              Sections
            </h3>
            <ul className="space-y-2 text-xs text-neutral-600">
              <li>
                <Link href="/blog" className="hover:text-neutral-950 transition-colors">
                  All Articles
                </Link>
              </li>
              {EDITORIAL_CATEGORY_LIST.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/blog/${cat.slug}`}
                    className="hover:text-neutral-950 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Vaylo AI SaaS Platform */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
              Vaylo AI Platform
            </h3>
            <ul className="space-y-2 text-xs text-neutral-600">
              <li>
                <Link href="/" className="hover:text-neutral-950 transition-colors">
                  SaaS Home
                </Link>
              </li>
              <li>
                <Link
                  href="/free-ats-resume-checker"
                  className="hover:text-neutral-950 transition-colors"
                >
                  Free ATS Resume Checker
                </Link>
              </li>
              <li>
                <Link
                  href="/ai-resume-builder"
                  className="hover:text-neutral-950 transition-colors"
                >
                  AI Resume Builder
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-neutral-950 transition-colors">
                  AI &amp; Tech Jobs Hub
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-neutral-950 transition-colors">
                  Pricing
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Editorial Standards */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 mb-3">
              Company &amp; Policies
            </h3>
            <ul className="space-y-2 text-xs text-neutral-600">
              <li>
                <Link href="/about" className="hover:text-neutral-950 transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-neutral-950 transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/editorial-policy"
                  className="hover:text-neutral-950 transition-colors"
                >
                  Editorial Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-neutral-950 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-neutral-950 transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-neutral-950 transition-colors">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} VayloAI. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/editorial-policy" className="hover:text-neutral-900">
              Editorial Policy
            </Link>
            <Link href="/privacy" className="hover:text-neutral-900">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-neutral-900">
              Terms
            </Link>
            <Link href="/sitemap.xml" className="hover:text-neutral-900">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
