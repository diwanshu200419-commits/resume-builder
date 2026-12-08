"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, X, ShieldCheck, BookOpen } from "lucide-react";
import { EDITORIAL_CATEGORY_LIST } from "@/lib/blog/categories";

interface EditorialHeaderProps {
  initialQuery?: string;
}

/**
 * Integrated publication navigation strip rendered inside blog pages
 * beneath the shared VayloAI Navbar. Uses VayloAI design tokens so both
 * dark and light modes match the rest of the SaaS.
 */
export function EditorialHeader({ initialQuery = "" }: EditorialHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/blog?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/blog");
    }
  };

  const isAllActive = pathname === "/blog";

  return (
    <div className="border-b border-border bg-surface/60 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Category Filter Strip */}
          <nav
            aria-label="Publication Categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 no-scrollbar"
          >
            <Link
              href="/blog"
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border ${
                isAllActive
                  ? "bg-accent text-white border-accent shadow-sm shadow-accent/25"
                  : "bg-surface-elevated/70 text-text-secondary border-border hover:border-accent/40 hover:text-text-primary"
              }`}
            >
              All Articles
            </Link>
            {EDITORIAL_CATEGORY_LIST.map((cat) => {
              const href = `/blog/${cat.slug}`;
              const active = pathname === href;
              return (
                <Link
                  key={cat.slug}
                  href={href}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border whitespace-nowrap ${
                    active
                      ? "bg-accent text-white border-accent shadow-sm shadow-accent/25"
                      : "bg-surface-elevated/70 text-text-secondary border-border hover:border-accent/40 hover:text-text-primary"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
            <Link
              href="/blog#career-guides"
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border bg-accent/10 text-accent border-accent/30 hover:bg-accent/20 whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Career &amp; Resume Guides
            </Link>
            <Link
              href="/editorial-policy"
              className={`shrink-0 hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                pathname === "/editorial-policy"
                  ? "bg-accent/15 text-accent border-accent/40"
                  : "bg-transparent text-text-muted border-transparent hover:text-text-primary"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Editorial Policy
            </Link>
          </nav>

          {/* Compact Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center relative w-full lg:w-72 shrink-0"
          >
            <Search className="w-3.5 h-3.5 text-text-muted absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search AI tools, code, guides..."
              aria-label="Search articles"
              className="h-9 w-full rounded-full border border-border bg-background pl-9 pr-9 text-xs text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  if (initialQuery) router.push("/blog");
                }}
                aria-label="Clear search"
                className="absolute right-3 text-text-muted hover:text-text-primary transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
