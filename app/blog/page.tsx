import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Clock, Search, Sparkles } from "lucide-react";
import {
  filterPublishedPosts,
  getCategoryCounts,
  getPublishedBlogPosts,
  paginatePosts,
  resolveArticleImage,
} from "@/lib/blog/queries";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { EditorialHeader } from "@/components/blog/EditorialHeader";
import { EditorialArticleCard } from "@/components/blog/EditorialArticleCard";
import { PaginationControls } from "@/components/blog/PaginationControls";

export const revalidate = 60;

const APP_URL = "https://www.vayloai.online";

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: { page?: string; q?: string };
}): Promise<Metadata> {
  const query = (searchParams?.q || "").trim();
  const pageNum = Math.max(1, Number(searchParams?.page || 1) || 1);
  const canonical =
    pageNum > 1 ? `${APP_URL}/blog?page=${pageNum}` : `${APP_URL}/blog`;

  return {
    title: query
      ? `Search "${query}" — VayloAI Publication`
      : pageNum > 1
        ? `VayloAI Publication (Page ${pageNum}) — AI Tools, Software & Technology`
        : "VayloAI Publication — Discover Better AI. Build Smarter.",
    description:
      "Independent global technology publication covering AI tools, software engineering, system architecture, objective comparisons, and career tutorials.",
    keywords: [
      "AI tools 2026",
      "best AI tools for small business",
      "ChatGPT vs Claude vs Gemini",
      "AI coding assistants",
      "Zapier vs Make vs n8n",
      "AI agents tutorial",
      "software engineering guides",
      "system design interview blueprints",
      "generative engine optimization GEO",
      "answer engine optimization AEO",
      "ATS resume optimization",
      "VayloAI publication",
    ],
    alternates: {
      canonical,
      languages: {
        en: canonical,
        "en-US": canonical,
        "en-GB": canonical,
        "en-IN": canonical,
        "en-CA": canonical,
        "en-AU": canonical,
        "x-default": canonical,
      },
    },
    robots: query
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
            "max-video-preview": -1,
          },
        },
    openGraph: {
      title: "VayloAI Publication — Discover Better AI. Build Smarter.",
      description:
        "In-depth reporting and practical guides on AI tools, software engineering, technology systems, comparisons, and tutorials.",
      url: canonical,
      siteName: "VayloAI",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: `${APP_URL}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "VayloAI Publication — AI, Software & Technology",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "VayloAI Publication — Discover Better AI. Build Smarter.",
      description:
        "Independent publication covering AI tools, software engineering, technology, comparisons, and tutorials.",
      creator: "@vayloai",
      images: [`${APP_URL}/og-image.png`],
    },
  };
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams?: { page?: string; q?: string };
}) {
  const query = (searchParams?.q || "").trim();
  const requestedPage = Number(searchParams?.page || 1) || 1;

  const [allPosts, categoryCounts] = await Promise.all([
    getPublishedBlogPosts(),
    getCategoryCounts(),
  ]);

  const filtered = filterPublishedPosts(allPosts, query);
  const isDefaultView = !query && requestedPage <= 1;

  // Lead story: featured post or newest published article
  const leadStory = isDefaultView
    ? filtered.find((p) => p.isFeatured) || filtered[0]
    : null;

  const remainingForGrid = leadStory
    ? filtered.filter((p) => p.slug !== leadStory.slug)
    : filtered;

  const { items: pagedPosts, currentPage, totalPages } = paginatePosts(
    remainingForGrid,
    requestedPage,
    9
  );

  // Transparent editorial depth ranking (longest, most comprehensive guides — zero fake view counts)
  const inDepthGuides = [...allPosts]
    .sort((a, b) => b.readingTimeMinutes - a.readingTimeMinutes)
    .slice(0, 4);

  const leadCover = leadStory ? resolveArticleImage(leadStory) : null;

  const visiblePostsForSchema = [
    ...(leadStory ? [leadStory] : []),
    ...pagedPosts,
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        name: "VayloAI Publication",
        url: `${APP_URL}/blog`,
        inLanguage: "en",
        description:
          "Discover Better AI. Build Smarter. Guides and analysis on AI tools, software engineering, technology systems, comparisons, and tutorials.",
        publisher: { "@id": `${APP_URL}/#organization` },
      },
      {
        "@type": "ItemList",
        itemListElement: visiblePostsForSchema.map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: `${APP_URL}/blog/${p.slug}`,
          name: p.title,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${APP_URL}/blog` },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <div className="pt-16">
        <EditorialHeader initialQuery={query} />
      </div>

      <main className="flex-1 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-14">
          {/* Search Status Banner */}
          {query && (
            <section className="border-b border-border pb-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-accent flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5" /> Search Results
                  </p>
                  <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-text-primary mt-1">
                    {filtered.length} {filtered.length === 1 ? "article" : "articles"} matching &ldquo;{query}&rdquo;
                  </h1>
                </div>
                <Link
                  href="/blog"
                  className="px-4 py-2 rounded-full border border-border bg-surface text-xs font-semibold text-text-primary hover:border-accent/50 transition-colors"
                >
                  Reset Search
                </Link>
              </div>
            </section>
          )}

          {/* Featured Editorial Story */}
          {leadStory && leadCover && (
            <section aria-labelledby="featured-heading" className="border-b border-border pb-12">
              <div className="flex items-center justify-between mb-5">
                <p
                  id="featured-heading"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-accent"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Featured Story
                </p>
                <span className="text-xs text-text-muted hidden sm:inline">
                  VayloAI Publication · Discover Better AI. Build Smarter.
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center rounded-2xl border border-border bg-surface p-4 sm:p-6">
                <Link
                  href={`/blog/${leadStory.slug}`}
                  className="lg:col-span-7 block relative aspect-[16/9] overflow-hidden rounded-xl border border-border bg-surface-elevated group"
                >
                  <Image
                    src={leadCover.src}
                    alt={leadCover.alt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="!h-full !w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                </Link>

                <div className="lg:col-span-5 space-y-5">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <Link
                      href={`/blog/${leadStory.categorySlug}`}
                      className="px-3 py-1 rounded-full bg-accent/15 text-accent border border-accent/30 font-semibold uppercase tracking-wider text-[10px] hover:bg-accent/25 transition-colors"
                    >
                      {leadStory.categoryName}
                    </Link>
                    <span className="text-text-muted flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {leadStory.readTime}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl xl:text-4xl font-black tracking-tight text-text-primary leading-[1.15]">
                    <Link
                      href={`/blog/${leadStory.slug}`}
                      className="hover:text-accent transition-colors"
                    >
                      {leadStory.title}
                    </Link>
                  </h1>

                  <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
                    {leadStory.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border text-xs text-text-muted">
                    <div>
                      <span className="font-semibold text-text-primary">{leadStory.author}</span>
                      <span className="mx-2">·</span>
                      <time dateTime={leadStory.date}>{leadStory.date}</time>
                    </div>
                    <Link
                      href={`/blog/${leadStory.slug}`}
                      className="inline-flex items-center gap-1.5 font-bold text-accent hover:text-accent-hover transition-colors"
                    >
                      Read Article <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Latest Articles */}
          <section aria-labelledby="latest-heading" className="space-y-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2
                  id="latest-heading"
                  className="text-2xl sm:text-3xl font-black tracking-tight text-text-primary"
                >
                  {query ? "Matching Articles" : "Latest Articles"}
                </h2>
                <p className="text-sm text-text-secondary mt-1">
                  {query
                    ? "Filtered across titles, excerpts, categories, and keywords."
                    : "Practical engineering guides, AI evaluations, and career blueprints."}
                </p>
              </div>
              <span className="text-xs font-medium text-text-muted px-3 py-1 rounded-full bg-surface border border-border">
                Page {currentPage} of {totalPages}
              </span>
            </div>

            {pagedPosts.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pagedPosts.map((post) => (
                    <EditorialArticleCard key={post.slug} post={post} />
                  ))}
                </div>

                <PaginationControls
                  basePath="/blog"
                  currentPage={currentPage}
                  totalPages={totalPages}
                  extraQuery={query ? { q: query } : undefined}
                />
              </>
            ) : (
              <div className="p-12 rounded-2xl border border-border bg-surface text-center space-y-3">
                <p className="text-base font-bold text-text-primary">
                  No articles matched &ldquo;{query}&rdquo;
                </p>
                <p className="text-sm text-text-secondary">
                  Try searching for &ldquo;AI&rdquo;, &ldquo;System Design&rdquo;, &ldquo;Cursor&rdquo;, or &ldquo;ATS&rdquo;.
                </p>
                <Link
                  href="/blog"
                  className="inline-block mt-2 px-5 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors"
                >
                  Clear Search
                </Link>
              </div>
            )}
          </section>

          {/* Global Trending Hashtags & Keywords */}
          <section aria-label="Trending Topics" className="pt-6 border-t border-border space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-accent">
              Worldwide Topics &amp; Hashtags
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "#AITools", q: "AI" },
                { label: "#ATSResume", q: "ATS" },
                { label: "#RemoteJobs", q: "Remote" },
                { label: "#SystemDesign", q: "System Design" },
                { label: "#InterviewPrep", q: "Interview" },
                { label: "#SoftwareEngineering", q: "Software" },
                { label: "#GenerativeAI", q: "LLM" },
                { label: "#SalaryNegotiation", q: "Salary" },
                { label: "#CareerGrowth", q: "Career" },
                { label: "#TechHiring2026", q: "Hiring" },
              ].map((tag) => (
                <Link
                  key={tag.label}
                  href={`/blog?q=${encodeURIComponent(tag.q)}`}
                  className="px-3 py-1.5 rounded-full border border-border bg-surface text-xs font-semibold text-text-secondary hover:border-accent/50 hover:text-accent transition-colors"
                >
                  {tag.label}
                </Link>
              ))}
            </div>
          </section>

          {/* Explore Categories */}
          <section aria-labelledby="categories-heading" className="pt-8 border-t border-border space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2
                  id="categories-heading"
                  className="text-2xl font-black tracking-tight text-text-primary"
                >
                  Explore Categories
                </h2>
                <p className="text-sm text-text-secondary mt-1">
                  Five focused editorial desks built for engineers, analysts, and technology leaders.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {categoryCounts.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/blog/${cat.slug}`}
                  className="group p-5 rounded-2xl border border-border bg-surface hover:bg-surface-elevated hover:border-accent/50 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-accent">
                        {cat.count} {cat.count === 1 ? "guide" : "guides"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-text-muted group-hover:text-accent transition-colors" />
                    </div>
                    <h3 className="text-base font-bold text-text-primary group-hover:text-accent transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-text-secondary leading-relaxed">{cat.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* In-Depth Guides (Sorted by Transparent Reading Depth — No Fake View Counts) */}
          <section aria-labelledby="depth-heading" className="pt-8 border-t border-border space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2
                  id="depth-heading"
                  className="text-2xl font-black tracking-tight text-text-primary flex items-center gap-2"
                >
                  <BookOpen className="w-5 h-5 text-accent" /> Most Comprehensive Guides
                </h2>
                <p className="text-sm text-text-secondary mt-1">
                  Ranked strictly by editorial depth and reading time — never fabricated traffic numbers.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inDepthGuides.map((guide, index) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${guide.slug}`}
                  className="group p-5 rounded-2xl border border-border bg-surface hover:bg-surface-elevated hover:border-accent/50 transition-all flex items-start gap-4"
                >
                  <span className="text-2xl font-black text-accent/40 group-hover:text-accent tabular-nums leading-none pt-0.5 transition-colors">
                    0{index + 1}
                  </span>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                      <span className="text-accent">{guide.categoryName}</span>
                      <span>·</span>
                      <span>{guide.readTime}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-text-primary leading-snug group-hover:text-accent transition-colors">
                      {guide.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
