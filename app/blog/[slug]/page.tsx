import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, ChevronRight, Clock, Calendar, RefreshCw } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import {
  getPublishedBlogPostBySlug,
  getPublishedBlogPosts,
  getRelatedPublishedPosts,
  resolveArticleImage,
} from "@/lib/blog/queries";
import { sanitizeArticleHtml } from "@/lib/blog/sanitize";
import { extractHeadingsAndInjectIds } from "@/lib/blog/toc";
import { EditorialHeader } from "@/components/blog/EditorialHeader";
import { EditorialFooter } from "@/components/blog/EditorialFooter";
import { EditorialArticleCard } from "@/components/blog/EditorialArticleCard";
import { AdSenseSlot } from "@/components/monetization/AdSenseSlot";
import { MONETIZATION_CONFIG } from "@/lib/monetization/affiliate-config";

export const revalidate = 60;
export const dynamicParams = true;

const APP_URL = "https://www.vayloai.online";

export async function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await getPublishedBlogPostBySlug(params.slug);
  if (!post) return {};

  const articleUrl = post.canonicalUrl || `${APP_URL}/blog/${post.slug}`;
  const cover = resolveArticleImage(post);
  const ogImageUrl = cover.src.startsWith("http")
    ? cover.src
    : `${APP_URL}${cover.src}`;

  return {
    title: post.seoTitle || post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: {
      canonical: articleUrl,
    },
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.description,
      url: articleUrl,
      siteName: "VayloAI",
      locale: "en_US",
      type: "article",
      publishedTime: new Date(post.date).toISOString(),
      modifiedTime: new Date(post.dateModified || post.date).toISOString(),
      authors: [post.author],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 675,
          alt: cover.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle || post.title,
      description: post.description,
      creator: "@vayloai",
      images: [ogImageUrl],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: { slug: string };
}) {
  const [post, allPublished] = await Promise.all([
    getPublishedBlogPostBySlug(params.slug),
    getPublishedBlogPosts(),
  ]);

  if (!post) notFound();

  const articleUrl = post.canonicalUrl || `${APP_URL}/blog/${post.slug}`;
  const cover = resolveArticleImage(post);
  const ogImageUrl = cover.src.startsWith("http")
    ? cover.src
    : `${APP_URL}${cover.src}`;

  const cleanHtml = sanitizeArticleHtml(post.content);
  const { htmlWithIds, headings } = extractHeadingsAndInjectIds(cleanHtml);
  const relatedPosts = getRelatedPublishedPosts(post, allPublished, 3);
  const showUpdatedDate = Boolean(post.dateModified && post.dateModified !== post.date);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${APP_URL}/blog` },
          {
            "@type": "ListItem",
            position: 3,
            name: post.categoryName,
            item: `${APP_URL}/blog/${post.categorySlug}`,
          },
          { "@type": "ListItem", position: 4, name: post.title, item: articleUrl },
        ],
      },
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        url: articleUrl,
        inLanguage: "en",
        image: [ogImageUrl],
        datePublished: new Date(post.date).toISOString(),
        dateModified: new Date(post.dateModified || post.date).toISOString(),
        articleSection: post.categoryName,
        author: {
          "@type": "Organization",
          name: post.author,
          url: APP_URL,
        },
        publisher: {
          "@id": `${APP_URL}/#organization`,
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": articleUrl,
        },
      },
      ...(post.faqs && post.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: post.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="min-h-screen bg-white text-neutral-950 flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <EditorialHeader />

      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          {/* Breadcrumbs & Back link */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500"
            >
              <Link href="/" className="hover:text-neutral-900">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/blog" className="hover:text-neutral-900">
                Blog
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href={`/blog/${post.categorySlug}`} className="hover:text-neutral-900">
                {post.categoryName}
              </Link>
            </nav>

            <Link
              href={`/blog/${post.categorySlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-neutral-950"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> More in {post.categoryName}
            </Link>
          </div>

          {/* Article Header */}
          <header className="max-w-4xl space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <Link
                href={`/blog/${post.categorySlug}`}
                className="px-3 py-1 rounded-full bg-neutral-950 text-white font-semibold uppercase tracking-wider text-[10px]"
              >
                {post.categoryName}
              </Link>
              <span className="text-neutral-500 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {post.readTime}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-neutral-950 leading-[1.12]">
              {post.title}
            </h1>

            <p className="text-base sm:text-xl text-neutral-600 leading-relaxed">
              {post.description}
            </p>

            {/* Author & Dates Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-neutral-200 text-xs text-neutral-600">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-neutral-950 text-white flex items-center justify-center font-bold text-sm">
                  {post.author.slice(0, 1)}
                </div>
                <div>
                  <p className="font-bold text-neutral-950">{post.author}</p>
                  <p className="text-[11px] text-neutral-500">
                    {post.authorRole || "VayloAI Editorial"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Published: <time dateTime={post.date}>{post.date}</time>
                </span>
                {showUpdatedDate && (
                  <span className="flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5" />
                    Updated: <time dateTime={post.dateModified}>{post.dateModified}</time>
                  </span>
                )}
              </div>
            </div>
          </header>

          {/* Featured Cover Image */}
          <figure className="max-w-4xl">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
              <Image
                src={cover.src}
                alt={cover.alt}
                width={1200}
                height={675}
                priority
                sizes="(max-width: 1024px) 100vw, 896px"
                className="h-full w-full object-cover"
              />
            </div>
          </figure>

          {/* Article Body + Sticky Table of Contents */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Mobile Collapsible TOC */}
            {headings.length > 0 && (
              <details className="lg:hidden rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                <summary className="text-xs font-bold uppercase tracking-wider text-neutral-900 cursor-pointer">
                  Table of Contents ({headings.length})
                </summary>
                <ul className="mt-3 space-y-2 text-xs text-neutral-700 border-t border-neutral-200 pt-3">
                  {headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-3 text-neutral-500" : "font-medium"}>
                      <a href={`#${h.id}`} className="hover:text-neutral-950 hover:underline">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {/* Main Reading Column (~68ch) */}
            <article className="lg:col-span-8 min-w-0">
              <div
                className="max-w-[68ch] text-neutral-800 text-base leading-[1.75] space-y-5
                  [&_h1]:text-3xl [&_h1]:font-black [&_h1]:text-neutral-950 [&_h1]:pt-6 [&_h1]:tracking-tight
                  [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-neutral-950 [&_h2]:pt-8 [&_h2]:pb-2 [&_h2]:border-b [&_h2]:border-neutral-200 [&_h2]:tracking-tight [&_h2]:scroll-mt-24
                  [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-neutral-900 [&_h3]:pt-4 [&_h3]:scroll-mt-24
                  [&_p]:text-neutral-700 [&_p]:leading-[1.8]
                  [&_a]:text-neutral-950 [&_a]:underline [&_a]:decoration-neutral-400 [&_a:hover]:decoration-neutral-950 [&_a]:font-medium
                  [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ul]:text-neutral-700
                  [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 [&_ol]:text-neutral-700
                  [&_strong]:font-bold [&_strong]:text-neutral-950
                  [&_blockquote]:border-l-4 [&_blockquote]:border-neutral-900 [&_blockquote]:bg-neutral-50 [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:italic [&_blockquote]:text-neutral-700 [&_blockquote]:rounded-r-xl
                  [&_pre]:bg-neutral-950 [&_pre]:text-neutral-100 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_pre]:text-xs [&_pre]:leading-relaxed
                  [&_code]:font-mono [&_code]:text-[0.875em] [&_:not(pre)>code]:bg-neutral-100 [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:rounded [&_:not(pre)>code]:text-neutral-900
                  [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_table]:text-sm [&_table]:my-6
                  [&_th]:border [&_th]:border-neutral-300 [&_th]:bg-neutral-100 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold [&_th]:text-neutral-900
                  [&_td]:border [&_td]:border-neutral-200 [&_td]:px-3 [&_td]:py-2 [&_td]:text-neutral-700
                  [&_img]:rounded-xl [&_img]:border [&_img]:border-neutral-200 [&_img]:my-4"
                dangerouslySetInnerHTML={{ __html: htmlWithIds }}
              />

              {/* Curated Internal Links if present */}
              {post.internalLinks && post.internalLinks.length > 0 && (
                <section className="mt-10 p-5 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-3 max-w-[68ch]">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
                    Further Reading
                  </h2>
                  <ul className="space-y-2 text-sm">
                    {post.internalLinks.map((lnk, idx) => (
                      <li key={idx}>
                        <Link
                          href={lnk.href}
                          className="font-semibold text-neutral-900 hover:underline inline-flex items-center gap-1"
                        >
                          {lnk.label} <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Future AdSense slot (renders null while NEXT_PUBLIC_ADSENSE_BLOG_SLOT is unset) */}
              <div className="max-w-[68ch]">
                <AdSenseSlot slotId={MONETIZATION_CONFIG.adsenseSlots.blogInArticle} />
              </div>

              {/* FAQs */}
              {post.faqs && post.faqs.length > 0 && (
                <section className="mt-12 pt-8 border-t border-neutral-200 space-y-5 max-w-[68ch]">
                  <h2 className="text-2xl font-extrabold tracking-tight text-neutral-950">
                    Frequently Asked Questions
                  </h2>
                  <div className="space-y-3">
                    {post.faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-xl border border-neutral-200 bg-neutral-50 space-y-2"
                      >
                        <h3 className="font-bold text-neutral-950 text-sm sm:text-base">
                          {faq.question}
                        </h3>
                        <p className="text-neutral-700 text-sm leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Author Biography */}
              <section className="mt-12 p-6 rounded-2xl border border-neutral-200 bg-neutral-50 max-w-[68ch] flex items-start gap-4">
                <div className="w-11 h-11 rounded-full bg-neutral-950 text-white flex items-center justify-center font-bold shrink-0">
                  {post.author.slice(0, 1)}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    About the Author
                  </p>
                  <h2 className="text-base font-bold text-neutral-950">{post.author}</h2>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {post.authorBio ||
                      "VayloAI editorial and engineering contributors publishing research-backed guides on AI tools, software architecture, and technical careers."}
                  </p>
                </div>
              </section>

              {/* Contextual Vaylo AI CTA */}
              <section className="mt-10 p-7 rounded-2xl border border-neutral-900 bg-neutral-950 text-white max-w-[68ch] space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-neutral-400">
                  Vaylo AI Platform
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  Putting these insights to work for your next role?
                </h2>
                <p className="text-sm text-neutral-300 leading-relaxed">
                  Test your resume against ATS parsers in seconds, optimize technical bullet points, or explore curated AI &amp; software hiring tracks.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/free-ats-resume-checker"
                    className="px-5 py-2.5 rounded-full bg-white text-neutral-950 text-xs font-bold hover:bg-neutral-200 transition-colors"
                  >
                    Free ATS Resume Check
                  </Link>
                  <Link
                    href="/jobs"
                    className="px-5 py-2.5 rounded-full border border-neutral-700 text-neutral-200 text-xs font-semibold hover:border-neutral-400 transition-colors"
                  >
                    Explore AI &amp; Tech Jobs
                  </Link>
                </div>
              </section>
            </article>

            {/* Desktop Sticky Table of Contents & Related Quick Nav */}
            <aside className="hidden lg:block lg:col-span-4 sticky top-24 space-y-6">
              {headings.length > 0 && (
                <div className="p-5 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                    In This Article
                  </h2>
                  <ul className="space-y-2 text-xs text-neutral-600">
                    {headings.map((h) => (
                      <li
                        key={h.id}
                        className={h.level === 3 ? "pl-3 text-neutral-500" : "font-medium"}
                      >
                        <a
                          href={`#${h.id}`}
                          className="hover:text-neutral-950 hover:underline transition-colors block py-0.5"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-5 rounded-2xl border border-neutral-200 bg-white space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Vaylo AI Tools
                </p>
                <p className="text-sm font-bold text-neutral-950">
                  Free 10-Second ATS Resume Audit
                </p>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Check keyword match and parser compatibility before applying to engineering roles.
                </p>
                <Link
                  href="/free-ats-resume-checker"
                  className="inline-flex items-center justify-center w-full py-2.5 rounded-full bg-neutral-950 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
                >
                  Check Resume Free
                </Link>
              </div>
            </aside>
          </div>

          {/* Related Articles */}
          {relatedPosts.length > 0 && (
            <section className="pt-12 border-t border-neutral-200 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black tracking-tight text-neutral-950">
                  Related Articles
                </h2>
                <Link
                  href={`/blog/${post.categorySlug}`}
                  className="text-xs font-semibold text-neutral-700 hover:text-neutral-950 hover:underline"
                >
                  View all {post.categoryName} →
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedPosts.map((rel) => (
                  <EditorialArticleCard key={rel.slug} post={rel} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <EditorialFooter />
    </div>
  );
}
