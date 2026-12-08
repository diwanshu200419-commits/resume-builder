import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, ChevronRight, Clock, Calendar, RefreshCw, Sparkles } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import {
  getPublishedBlogPostBySlug,
  getPublishedBlogPosts,
  getRelatedPublishedPosts,
  resolveArticleImage,
} from "@/lib/blog/queries";
import { sanitizeArticleHtml } from "@/lib/blog/sanitize";
import { extractHeadingsAndInjectIds } from "@/lib/blog/toc";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { EditorialHeader } from "@/components/blog/EditorialHeader";
import { EditorialArticleCard } from "@/components/blog/EditorialArticleCard";
import { AdSenseSlot } from "@/components/monetization/AdSenseSlot";
import { MONETIZATION_CONFIG } from "@/lib/monetization/affiliate-config";

export const revalidate = 60;
export const dynamicParams = true;

const APP_URL = "https://www.vayloai.online";

function safeIsoDate(input: string | null | undefined): string {
  if (!input) return new Date().toISOString();
  const d = new Date(input);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

function toHashtag(kw: string): string {
  const clean = kw.trim().replace(/^#+/, "");
  return clean ? `#${clean.replace(/\s+/g, "")}` : "";
}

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

  const publishedIso = safeIsoDate(post.date);
  const modifiedIso = safeIsoDate(post.dateModified || post.date);

  return {
    title: post.seoTitle || post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: {
      canonical: articleUrl,
      languages: {
        en: articleUrl,
        "en-US": articleUrl,
        "en-GB": articleUrl,
        "en-IN": articleUrl,
        "en-CA": articleUrl,
        "en-AU": articleUrl,
        "x-default": articleUrl,
      },
    },
    robots: {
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
      title: post.seoTitle || post.title,
      description: post.description,
      url: articleUrl,
      siteName: "VayloAI",
      locale: "en_US",
      type: "article",
      publishedTime: publishedIso,
      modifiedTime: modifiedIso,
      authors: [post.author],
      tags: post.keywords,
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
  const wordCount = cleanHtml
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;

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
        isAccessibleForFree: true,
        wordCount,
        timeRequired: `PT${Math.max(1, post.readingTimeMinutes || 5)}M`,
        keywords: post.keywords.join(", "),
        about: post.keywords.slice(0, 6).map((kw) => ({
          "@type": "Thing",
          name: kw,
        })),
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".aeo-direct-answer"],
        },
        image: [ogImageUrl],
        datePublished: safeIsoDate(post.date),
        dateModified: safeIsoDate(post.dateModified || post.date),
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
    <div className="min-h-screen bg-background text-text-primary flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <div className="pt-16">
        <EditorialHeader />
      </div>

      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          {/* Breadcrumbs & Back link */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted"
            >
              <Link href="/" className="hover:text-text-primary transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link href="/blog" className="hover:text-text-primary transition-colors">
                Blog
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <Link
                href={`/blog/${post.categorySlug}`}
                className="hover:text-text-primary transition-colors"
              >
                {post.categoryName}
              </Link>
            </nav>

            <Link
              href={`/blog/${post.categorySlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-hover transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> More in {post.categoryName}
            </Link>
          </div>

          {/* Article Header */}
          <header className="max-w-4xl space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <Link
                href={`/blog/${post.categorySlug}`}
                className="px-3 py-1 rounded-full bg-accent/15 text-accent border border-accent/30 font-semibold uppercase tracking-wider text-[10px] hover:bg-accent/25 transition-colors"
              >
                {post.categoryName}
              </Link>
              <span className="text-text-muted flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {post.readTime}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-text-primary leading-[1.12]">
              {post.title}
            </h1>

            <p className="text-base sm:text-xl text-text-secondary leading-relaxed">
              {post.description}
            </p>

            {/* Author & Dates Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-border text-xs text-text-secondary">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-accent text-white flex items-center justify-center font-bold text-sm shadow-sm shadow-accent/30">
                  {post.author.slice(0, 1)}
                </div>
                <div>
                  <p className="font-bold text-text-primary">{post.author}</p>
                  <p className="text-[11px] text-text-muted">
                    {post.authorRole || "VayloAI Editorial"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted">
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
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-surface-elevated">
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 896px"
                className="!h-full !w-full object-cover"
              />
            </div>
          </figure>

          {/* Article Body + Sticky Table of Contents */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Mobile Collapsible TOC */}
            {headings.length > 0 && (
              <details className="lg:hidden rounded-xl border border-border bg-surface p-4">
                <summary className="text-xs font-bold uppercase tracking-wider text-text-primary cursor-pointer">
                  Table of Contents ({headings.length})
                </summary>
                <ul className="mt-3 space-y-2 text-xs text-text-secondary border-t border-border pt-3">
                  {headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-3 text-text-muted" : "font-medium"}>
                      <a href={`#${h.id}`} className="hover:text-accent hover:underline">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {/* Main Reading Column (~68ch) */}
            <article className="lg:col-span-8 min-w-0">
              {/* AEO / GEO Direct Answer Summary */}
              <aside
                aria-label="Quick Summary"
                className="aeo-direct-answer max-w-[68ch] mb-8 p-5 sm:p-6 rounded-2xl border border-accent/30 bg-surface space-y-3"
              >
                <p className="text-[11px] font-bold uppercase tracking-widest text-accent flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Quick Answer &amp; Key Summary
                </p>
                <p className="text-sm sm:text-base text-text-primary leading-relaxed font-medium">
                  {post.description}
                </p>
                {post.keywords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {post.keywords.slice(0, 8).map((kw) => (
                      <Link
                        key={kw}
                        href={`/blog?q=${encodeURIComponent(kw.replace(/^#+/, ""))}`}
                        className="px-2.5 py-1 rounded-full bg-surface-elevated border border-border text-[11px] font-medium text-text-secondary hover:border-accent/50 hover:text-text-primary transition-colors"
                      >
                        {toHashtag(kw)}
                      </Link>
                    ))}
                  </div>
                )}
              </aside>

              <div
                className="max-w-[68ch] text-text-secondary text-base leading-[1.75] space-y-5
                  [&_h1]:text-3xl [&_h1]:font-black [&_h1]:text-text-primary [&_h1]:pt-6 [&_h1]:tracking-tight
                  [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-text-primary [&_h2]:pt-8 [&_h2]:pb-2 [&_h2]:border-b [&_h2]:border-border [&_h2]:tracking-tight [&_h2]:scroll-mt-24
                  [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-text-primary [&_h3]:pt-4 [&_h3]:scroll-mt-24
                  [&_p]:text-text-secondary [&_p]:leading-[1.8]
                  [&_a]:text-accent [&_a]:underline [&_a]:decoration-accent/40 [&_a:hover]:decoration-accent [&_a]:font-medium
                  [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ul]:text-text-secondary
                  [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 [&_ol]:text-text-secondary
                  [&_strong]:font-bold [&_strong]:text-text-primary
                  [&_blockquote]:border-l-4 [&_blockquote]:border-accent [&_blockquote]:bg-surface [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:italic [&_blockquote]:text-text-secondary [&_blockquote]:rounded-r-xl
                  [&_pre]:bg-[#0B0F19] [&_pre]:text-slate-100 [&_pre]:border [&_pre]:border-border [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_pre]:text-xs [&_pre]:leading-relaxed
                  [&_code]:font-mono [&_code]:text-[0.875em] [&_:not(pre)>code]:bg-surface-elevated [&_:not(pre)>code]:border [&_:not(pre)>code]:border-border [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:rounded [&_:not(pre)>code]:text-accent
                  [&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_table]:text-sm [&_table]:my-6
                  [&_th]:border [&_th]:border-border [&_th]:bg-surface-elevated [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold [&_th]:text-text-primary
                  [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_td]:text-text-secondary
                  [&_img]:rounded-xl [&_img]:border [&_img]:border-border [&_img]:my-4"
                dangerouslySetInnerHTML={{ __html: htmlWithIds }}
              />

              {/* Curated Internal Links if present */}
              {post.internalLinks && post.internalLinks.length > 0 && (
                <section className="mt-10 p-5 rounded-2xl border border-border bg-surface space-y-3 max-w-[68ch]">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-accent">
                    Further Reading
                  </h2>
                  <ul className="space-y-2 text-sm">
                    {post.internalLinks.map((lnk, idx) => (
                      <li key={idx}>
                        <Link
                          href={lnk.href}
                          className="font-semibold text-text-primary hover:text-accent hover:underline inline-flex items-center gap-1 transition-colors"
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
                <section className="mt-12 pt-8 border-t border-border space-y-5 max-w-[68ch]">
                  <h2 className="text-2xl font-extrabold tracking-tight text-text-primary">
                    Frequently Asked Questions
                  </h2>
                  <div className="space-y-3">
                    {post.faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-xl border border-border bg-surface space-y-2"
                      >
                        <h3 className="font-bold text-text-primary text-sm sm:text-base">
                          {faq.question}
                        </h3>
                        <p className="text-text-secondary text-sm leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Topics, Keywords & Hashtags for Worldwide Discovery */}
              {post.keywords.length > 0 && (
                <section className="mt-10 p-5 rounded-2xl border border-border bg-surface space-y-3 max-w-[68ch]">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-accent">
                    Topics, Keywords &amp; Hashtags
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {post.keywords.map((kw) => {
                      const cleanKw = kw.replace(/^#+/, "");
                      return (
                        <Link
                          key={kw}
                          href={`/blog?q=${encodeURIComponent(cleanKw)}`}
                          className="px-3 py-1 rounded-full bg-surface-elevated border border-border text-xs font-medium text-text-secondary hover:border-accent/50 hover:text-accent transition-colors"
                        >
                          {toHashtag(kw)} <span className="text-text-muted text-[11px]">({cleanKw})</span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Author Biography */}
              <section className="mt-12 p-6 rounded-2xl border border-border bg-surface max-w-[68ch] flex items-start gap-4">
                <div className="w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center font-bold shrink-0 shadow-sm shadow-accent/30">
                  {post.author.slice(0, 1)}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-accent">
                    About the Author
                  </p>
                  <h2 className="text-base font-bold text-text-primary">{post.author}</h2>
                  <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
                    {post.authorBio ||
                      "VayloAI editorial and engineering contributors publishing research-backed guides on AI tools, software architecture, and technical careers."}
                  </p>
                </div>
              </section>

              {/* Contextual Vaylo AI CTA */}
              <section className="mt-10 p-7 rounded-2xl border border-accent/30 bg-gradient-to-br from-surface via-surface-elevated to-surface max-w-[68ch] space-y-4">
                <p className="text-[11px] font-bold uppercase tracking-widest text-accent">
                  VayloAI Platform
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-text-primary">
                  Putting these insights to work for your next role?
                </h2>
                <p className="text-sm text-text-secondary leading-relaxed">
                  Test your resume against ATS parsers in seconds, optimize technical bullet points, or explore curated AI &amp; software hiring tracks.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/free-ats-resume-checker"
                    className="px-5 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-bold transition-colors shadow-sm shadow-accent/30"
                  >
                    Free ATS Resume Check
                  </Link>
                  <Link
                    href="/blog#career-guides"
                    className="px-5 py-2.5 rounded-full border border-border bg-background/60 text-text-primary text-xs font-semibold hover:border-accent/50 transition-colors"
                  >
                    Career &amp; Resume Guides
                  </Link>
                  <Link
                    href="/jobs"
                    className="px-5 py-2.5 rounded-full border border-border bg-background/60 text-text-primary text-xs font-semibold hover:border-accent/50 transition-colors"
                  >
                    Explore AI &amp; Tech Jobs
                  </Link>
                </div>
              </section>
            </article>

            {/* Desktop Sticky Table of Contents & Related Quick Nav */}
            <aside className="hidden lg:block lg:col-span-4 sticky top-24 space-y-6">
              {headings.length > 0 && (
                <div className="p-5 rounded-2xl border border-border bg-surface space-y-3">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-text-primary">
                    In This Article
                  </h2>
                  <ul className="space-y-2 text-xs text-text-secondary">
                    {headings.map((h) => (
                      <li
                        key={h.id}
                        className={h.level === 3 ? "pl-3 text-text-muted" : "font-medium"}
                      >
                        <a
                          href={`#${h.id}`}
                          className="hover:text-accent hover:underline transition-colors block py-0.5"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="p-5 rounded-2xl border border-accent/25 bg-surface space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-accent">
                  VayloAI Tools
                </p>
                <p className="text-sm font-bold text-text-primary">
                  Free 10-Second ATS Resume Audit
                </p>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Check keyword match and parser compatibility before applying to your next role.
                </p>
                <Link
                  href="/free-ats-resume-checker"
                  className="inline-flex items-center justify-center w-full py-2.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors"
                >
                  Check Resume Free
                </Link>
              </div>

              <div className="p-5 rounded-2xl border border-border bg-surface space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-text-primary">
                    Career &amp; ATS Guides
                  </p>
                  <Link
                    href="/blog#career-guides"
                    className="text-[11px] font-semibold text-accent hover:underline"
                  >
                    All Guides
                  </Link>
                </div>
                <ul className="space-y-2 text-xs text-text-secondary">
                  {[
                    { href: "/how-to-write-a-resume", label: "How to Write a Resume (2026)" },
                    { href: "/ats-resume-guide", label: "How to Pass ATS Filters" },
                    { href: "/fresher-resume-guide", label: "Fresher Resume Guide India" },
                    { href: "/interview-questions-and-answers", label: "50 Interview Q&A Models" },
                    { href: "/technical-interview-mcq", label: "All-Field MCQ Practice Hub" },
                    { href: "/resume", label: "21 Role & Country Guides" },
                  ].map((g) => (
                    <li key={g.href}>
                      <Link
                        href={g.href}
                        className="hover:text-accent hover:underline inline-flex items-center justify-between w-full gap-2 transition-colors py-0.5"
                      >
                        <span>{g.label}</span>
                        <ArrowUpRight className="w-3 h-3 shrink-0 text-text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {/* Related Articles */}
          {relatedPosts.length > 0 && (
            <section className="pt-12 border-t border-border space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-black tracking-tight text-text-primary">
                  Related Articles
                </h2>
                <Link
                  href={`/blog/${post.categorySlug}`}
                  className="text-xs font-semibold text-accent hover:text-accent-hover hover:underline transition-colors"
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

      <Footer />
    </div>
  );
}
