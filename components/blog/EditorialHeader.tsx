"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X, ArrowUpRight } from "lucide-react";
import { EDITORIAL_CATEGORY_LIST } from "@/lib/blog/categories";

interface EditorialHeaderProps {
  initialQuery?: string;
}

export function EditorialHeader({ initialQuery = "" }: EditorialHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(Boolean(initialQuery));
  const [query, setQuery] = useState(initialQuery);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/blog?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/blog");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-4 min-w-0">
            <Link
              href="/blog"
              className="flex flex-col leading-none group shrink-0"
              aria-label="Vaylo AI Publication Home"
            >
              <span className="text-lg sm:text-xl font-black tracking-tight text-neutral-950">
                VAYLO <span className="font-semibold text-neutral-500">AI</span>
              </span>
              <span className="hidden sm:block text-[10px] font-medium tracking-wide text-neutral-500 mt-0.5">
                Discover Better AI. Build Smarter.
              </span>
            </Link>
          </div>

          {/* Desktop Category Nav */}
          <nav
            aria-label="Publication Categories"
            className="hidden lg:flex items-center gap-6"
          >
            {EDITORIAL_CATEGORY_LIST.map((cat) => {
              const href = `/blog/${cat.slug}`;
              const active = pathname === href;
              return (
                <Link
                  key={cat.slug}
                  href={href}
                  className={`text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "text-neutral-950 underline decoration-2 underline-offset-8"
                      : "text-neutral-600 hover:text-neutral-950"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            {searchOpen ? (
              <form
                onSubmit={handleSearchSubmit}
                className="hidden md:flex items-center relative"
              >
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search articles..."
                  aria-label="Search articles"
                  className="h-9 w-56 rounded-full border border-neutral-300 bg-neutral-50 pl-8 pr-8 text-xs text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-900 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSearchOpen(false);
                    if (initialQuery) router.push("/blog");
                  }}
                  aria-label="Close search"
                  className="absolute right-2.5 text-neutral-400 hover:text-neutral-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Open article search"
                className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-neutral-200 text-xs font-medium text-neutral-700 hover:border-neutral-400 hover:text-neutral-950 transition-colors"
              >
                <Search className="w-3.5 h-3.5" /> Search
              </button>
            )}

            <Link
              href="/free-ats-resume-checker"
              className="hidden sm:inline-flex items-center gap-1 h-9 px-4 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors whitespace-nowrap"
            >
              Try Vaylo AI <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle publication menu"
              className="lg:hidden p-2 rounded-lg text-neutral-700 hover:bg-neutral-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-neutral-200 py-4 space-y-4">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles, topics, categories..."
                aria-label="Search articles"
                className="h-10 w-full rounded-lg border border-neutral-300 bg-neutral-50 pl-9 pr-3 text-sm text-neutral-900 focus:border-neutral-900 focus:bg-white focus:outline-none"
              />
            </form>

            <nav aria-label="Mobile Publication Categories" className="grid grid-cols-2 gap-2">
              {EDITORIAL_CATEGORY_LIST.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/blog/${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border ${
                    pathname === `/blog/${cat.slug}`
                      ? "border-neutral-900 bg-neutral-950 text-white"
                      : "border-neutral-200 text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  {cat.name}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
              <Link
                href="/free-ats-resume-checker"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-lg bg-neutral-950 text-white text-xs font-semibold"
              >
                Try Vaylo AI Free
              </Link>
              <Link
                href="/jobs"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-lg border border-neutral-300 text-neutral-800 text-xs font-semibold"
              >
                AI &amp; Tech Jobs
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
