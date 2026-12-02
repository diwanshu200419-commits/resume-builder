import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Clock, Search } from "lucide-react";
import {
  filterPublishedPosts,
  getCategoryCounts,
  getPublishedBlogPosts,
  paginatePosts,
  resolveArticleImage,
} from "@/lib/blog/queries";
import { EditorialHeader } from "@/components/blog/EditorialHeader";
import { EditorialFooter } from "@/components/blog/EditorialFooter";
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
      "AI tools",
      "software engineering",
      "technology publication",
      "system design",
      "developer tutorials",
      "VayloAI blog",
    ],
    alternates: { canonical },
    robots: query ? { index: false, follow: true } : undefined,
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
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${APP_URL}/blog` },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-neutral-950 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EditorialHeader initialQuery={query} />

      <main className="flex-1 py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Search Status Banner */}
          {query && (
            <section className="border-b border-neutral-200 pb-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-neutral-500 flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5" /> Search Results
                  </p>
                  <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-neutral-950 mt-1">
                    {filtered.length} {filtered.length === 1 ? "article" : "articles"} matching &ldquo;{query}&rdquo;
                  </h1>
                </div>
                <Link
                  href="/blog"
                  className="px-4 py-2 rounded-full border border-neutral-300 text-xs font-semibold text-neutral-800 hover:bg-neutral-100"
                >
                  Reset Search
                </Link>
              </div>
            </section>
          )}

          {/* B. Featured Editorial Section */}
          {leadStory && leadCover && (
            <section aria-labelledby="featured-heading" className="border-b border-neutral-200 pb-14">
              <div className="flex items-center justify-between mb-6">
                <p
                  id="featured-heading"
                  className="text-xs font-bold uppercase tracking-widest text-neutral-500"
                >
                  Featured Story
                </p>
                <span className="text-xs text-neutral-500 hidden sm:inline">
                  VAYLO AI · Discover Better AI. Build Smarter.
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                <Link
                  href={`/blog/${leadStory.slug}`}
                  className="lg:col-span-7 block relative aspect-[16/9] overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 group"
                >
                  <Image
                    src={leadCover.src}
                    alt={leadCover.alt}
                    width={1200}
                    height={675}
                    priority
                    sizes="(max-width: 1024px) 100vw, 60vw"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                  />
                </Link>

                <div className="lg:col-span-5 space-y-5">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <Link
                      href={`/blog/${leadStory.categorySlug}`}
                      className="px-3 py-1 rounded-full bg-neutral-950 text-white font-semibold uppercase tracking-wider text-[10px]"
                    >
                      {leadStory.categoryName}
                    </Link>
                    <span className="text-neutral-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {leadStory.readTime}
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-neutral-950 leading-[1.15]">
                    <Link
                      href={`/blog/${leadStory.slug}`}
                      className="hover:text-neutral-700 transition-colors"
                    >
                      {leadStory.title}
                    </Link>
                  </h1>

                  <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                    {leadStory.description}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-neutral-200 text-xs text-neutral-500">
                    <div>
                      <span className="font-semibold text-neutral-900">{leadStory.author}</span>
                      <span className="mx-2">·</span>
                      <time dateTime={leadStory.date}>{leadStory.date}</time>
                    </div>
                    <Link
                      href={`/blog/${leadStory.slug}`}
                      className="inline-flex items-center gap-1.5 font-bold text-neutral-950 hover:underline"
                    >
                      Read Article <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* C. Latest Articles */}
          <section aria-labelledby="latest-heading" className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2
                  id="latest-heading"
                  className="text-2xl sm:text-3xl font-black tracking-tight text-neutral-950"
                >
                  {query ? "Matching Articles" : "Latest Articles"}
                </h2>
                <p className="text-sm text-neutral-600 mt-1">
                  {query
                    ? "Filtered across titles, excerpts, categories, and keywords."
                    : "Practical engineering guides, AI evaluations, and career blueprints."}
                </p>
              </div>
              <span className="text-xs font-medium text-neutral-500">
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
                  query={query || undefined}
                />
              </>
            ) : (
              <div className="p-12 rounded-2xl border border-neutral-200 bg-neutral-50 text-center space-y-3">
                <p className="text-base font-bold text-neutral-900">
                  No articles matched &ldquo;{query}&rdquo;
                </p>
                <p className="text-sm text-neutral-600">
                  Try searching for &ldquo;AI&rdquo;, &ldquo;System Design&rdquo;, &ldquo;React&rdquo;, or &ldquo;ATS&rdquo;.
                </p>
                <Link
                  href="/blog"
                  className="inline-block mt-2 px-5 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold"
                >
                  Clear Search
                </Link>
              </div>
            )}
          </section>

          {/* D. Explore Categories */}
          <section aria-labelledby="categories-heading" className="pt-8 border-t border-neutral-200 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2
                  id="categories-heading"
                  className="text-2xl font-black tracking-tight text-neutral-950"
                >
                  Explore Categories
                </h2>
                <p className="text-sm text-neutral-600 mt-1">
                  Five focused editorial desks built for engineers, analysts, and technology leaders.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {categoryCounts.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/blog/${cat.slug}`}
                  className="group p-5 rounded-2xl border border-neutral-200 bg-neutral-50 hover:bg-white hover:border-neutral-900 transition-colors flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-neutral-500">
                        {cat.count} {cat.count === 1 ? "guide" : "guides"}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-950 transition-colors" />
                    </div>
                    <h3 className="text-base font-bold text-neutral-950">{cat.name}</h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">{cat.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* E. In-Depth Guides (Sorted by Transparent Reading Depth — No Fake View Counts) */}
          <section aria-labelledby="depth-heading" className="pt-8 border-t border-neutral-200 space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2
                  id="depth-heading"
                  className="text-2xl font-black tracking-tight text-neutral-950 flex items-center gap-2"
                >
                  <BookOpen className="w-5 h-5 text-neutral-900" /> Most Comprehensive Guides
                </h2>
                <p className="text-sm text-neutral-600 mt-1">
                  Ranked strictly by editorial depth and reading time — never fabricated traffic numbers.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {inDepthGuides.map((guide, index) => (
                <Link
                  key={guide.slug}
                  href={`/blog/${guide.slug}`}
                  className="p-5 rounded-2xl border border-neutral-200 bg-white hover:border-neutral-900 transition-colors flex items-start gap-4"
                >
                  <span className="text-2xl font-black text-neutral-300 tabular-nums leading-none pt-0.5">
                    0{index + 1}
                  </span>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      <span>{guide.categoryName}</span>
                      <span>·</span>
                      <span>{guide.readTime}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-bold text-neutral-950 leading-snug">
                      {guide.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <EditorialFooter />
    </div>
  );
}
