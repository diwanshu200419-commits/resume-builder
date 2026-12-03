import Link from "next/link";
import type { Metadata } from "next";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { EditorialHeader } from "@/components/blog/EditorialHeader";
import { EditorialArticleCard } from "@/components/blog/EditorialArticleCard";
import { PaginationControls } from "@/components/blog/PaginationControls";
import { EDITORIAL_CATEGORY_LIST, getCategoryMeta } from "@/lib/blog/categories";
import { getPublishedPostsByCategory, paginatePosts } from "@/lib/blog/queries";
import type { CanonicalCategorySlug } from "@/lib/blog/types";
import { ChevronRight } from "lucide-react";

const APP_URL = "https://www.vayloai.online";

export function buildCategoryMetadata(
  slug: CanonicalCategorySlug,
  pageParam?: string
): Metadata {
  const meta = getCategoryMeta(slug);
  const pageNum = Math.max(1, Number(pageParam || 1) || 1);
  const canonical =
    pageNum > 1 ? `${APP_URL}/blog/${slug}?page=${pageNum}` : `${APP_URL}/blog/${slug}`;

  return {
    title: pageNum > 1 ? `${meta.name} (Page ${pageNum}) | VayloAI` : meta.seoTitle,
    description: meta.seoDescription,
    keywords: [
      meta.name,
      `${meta.name} guides`,
      `${meta.name} 2026`,
      "VayloAI publication",
      "AI tools",
      "software engineering",
      "technical tutorials",
    ],
    alternates: {
      canonical,
      languages: {
        en: canonical,
        "x-default": canonical,
      },
    },
    openGraph: {
      title: meta.seoTitle,
      description: meta.seoDescription,
      url: canonical,
      siteName: "VayloAI",
      locale: "en_US",
      type: "website",
      images: [
        {
          url: `${APP_URL}${meta.defaultImage}`,
          width: 1200,
          height: 675,
          alt: meta.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.seoTitle,
      description: meta.seoDescription,
      creator: "@vayloai",
      images: [`${APP_URL}${meta.defaultImage}`],
    },
  };
}

export async function CategoryArchivePageView({
  slug,
  pageParam,
}: {
  slug: CanonicalCategorySlug;
  pageParam?: string;
}) {
  const meta = getCategoryMeta(slug);
  const allCategoryPosts = await getPublishedPostsByCategory(slug);
  const requestedPage = Number(pageParam || 1) || 1;
  const { items, currentPage, totalPages, totalItems } = paginatePosts(
    allCategoryPosts,
    requestedPage,
    9
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${meta.name} — VayloAI Publication`,
        description: meta.seoDescription,
        url: `${APP_URL}/blog/${meta.slug}`,
        inLanguage: "en",
        isPartOf: { "@id": `${APP_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: items.map((post, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: `${APP_URL}/blog/${post.slug}`,
            name: post.title,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${APP_URL}/blog` },
          {
            "@type": "ListItem",
            position: 3,
            name: meta.name,
            item: `${APP_URL}/blog/${meta.slug}`,
          },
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
        <EditorialHeader />
      </div>

      <main className="flex-1 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-text-muted">
            <Link href="/" className="hover:text-text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/blog" className="hover:text-text-primary transition-colors">
              Blog
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-text-primary">{meta.name}</span>
          </nav>

          {/* Category Hero */}
          <header className="border-b border-border pb-8 max-w-3xl space-y-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-accent/10 border border-accent/25 text-[11px] font-bold uppercase tracking-widest text-accent">
              Section · {totalItems} Published {totalItems === 1 ? "Article" : "Articles"}
            </span>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-text-primary">
              {meta.name}
            </h1>
            <p className="text-base sm:text-lg text-text-secondary leading-relaxed">
              {meta.description}
            </p>
          </header>

          {/* Articles Grid or Honest Empty State */}
          {items.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((post, idx) => (
                  <EditorialArticleCard
                    key={post.slug}
                    post={post}
                    priorityImage={idx === 0 && currentPage === 1}
                  />
                ))}
              </div>

              <PaginationControls
                basePath={`/blog/${meta.slug}`}
                currentPage={currentPage}
                totalPages={totalPages}
              />
            </>
          ) : (
            <div className="p-10 rounded-2xl border border-border bg-surface text-center space-y-3">
              <h2 className="text-lg font-bold text-text-primary">
                New {meta.name} articles are in editorial review
              </h2>
              <p className="text-sm text-text-secondary max-w-lg mx-auto">
                We only publish thoroughly researched guides. Browse our other active sections below in the meantime.
              </p>
              <Link
                href="/blog"
                className="inline-block mt-2 px-5 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors"
              >
                Explore All Articles
              </Link>
            </div>
          )}

          {/* Other Categories */}
          <section className="pt-8 border-t border-border space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">
              More Sections on VayloAI
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {EDITORIAL_CATEGORY_LIST.filter((c) => c.slug !== slug).map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/blog/${cat.slug}`}
                  className="px-4 py-2 rounded-full border border-border bg-surface hover:border-accent/50 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors"
                >
                  {cat.name}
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
