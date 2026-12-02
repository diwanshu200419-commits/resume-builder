import Link from "next/link";
import type { Metadata } from "next";
import { EditorialHeader } from "@/components/blog/EditorialHeader";
import { EditorialFooter } from "@/components/blog/EditorialFooter";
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
    alternates: { canonical },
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
    <div className="min-h-screen bg-white text-neutral-950 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EditorialHeader />

      <main className="flex-1 py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-neutral-500">
            <Link href="/" className="hover:text-neutral-900">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/blog" className="hover:text-neutral-900">
              Blog
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-neutral-900">{meta.name}</span>
          </nav>

          {/* Category Hero */}
          <header className="border-b border-neutral-200 pb-8 max-w-3xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-neutral-500">
              Section · {totalItems} Published {totalItems === 1 ? "Article" : "Articles"}
            </p>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-neutral-950">
              {meta.name}
            </h1>
            <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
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
            <div className="p-10 rounded-2xl border border-neutral-200 bg-neutral-50 text-center space-y-3">
              <h2 className="text-lg font-bold text-neutral-900">
                New {meta.name} articles are in editorial review
              </h2>
              <p className="text-sm text-neutral-600 max-w-lg mx-auto">
                We only publish thoroughly researched guides. Browse our other active sections below in the meantime.
              </p>
              <Link
                href="/blog"
                className="inline-block mt-2 px-5 py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold"
              >
                Explore All Articles
              </Link>
            </div>
          )}

          {/* Other Categories */}
          <section className="pt-8 border-t border-neutral-200 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-500">
              More Sections on Vaylo AI
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {EDITORIAL_CATEGORY_LIST.filter((c) => c.slug !== slug).map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/blog/${cat.slug}`}
                  className="px-4 py-2 rounded-full border border-neutral-200 bg-neutral-50 hover:border-neutral-900 text-xs font-semibold text-neutral-800 transition-colors"
                >
                  {cat.name}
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
