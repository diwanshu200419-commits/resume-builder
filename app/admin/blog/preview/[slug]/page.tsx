import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, Clock, Eye } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { PHASE5_DRAFT_ARTICLES } from "@/lib/blog/phase5-drafts";
import { getCategoryMeta } from "@/lib/blog/categories";
import { sanitizeArticleHtml } from "@/lib/blog/sanitize";
import { extractHeadingsAndInjectIds } from "@/lib/blog/toc";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Draft Preview | VayloAI CMS",
  robots: { index: false, follow: false },
};

export default async function AdminDraftPreviewPage({
  params,
}: {
  params: { slug: string };
}) {
  let draftView: {
    slug: string;
    title: string;
    excerpt: string;
    categorySlug: string;
    categoryName: string;
    author: string;
    status: string;
    image: string;
    imageAlt: string;
    readTime: string;
    contentHtml: string;
    faqs: Array<{ question: string; answer: string }>;
    internalLinks: Array<{ label: string; href: string }>;
    seoTitle: string;
    metaDescription: string;
    canonicalUrl: string;
  } | null = null;

  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("blog_posts")
      .select(
        `
        *,
        category:blog_categories(slug, name),
        author:blog_authors(name)
      `
      )
      .eq("slug", params.slug)
      .maybeSingle();

    if (!error && data) {
      const catSlug = data.category?.slug || "tutorials";
      const catMeta = getCategoryMeta(catSlug);
      draftView = {
        slug: data.slug,
        title: data.title,
        excerpt: data.excerpt || data.meta_description || "",
        categorySlug: catSlug,
        categoryName: data.category?.name || catMeta.name,
        author: data.author?.name || "VayloAI Editorial",
        status: data.status,
        image: data.featured_image_url || catMeta.defaultImage,
        imageAlt: data.featured_image_alt || data.title,
        readTime: `${data.reading_time_minutes || 1} min read`,
        contentHtml: data.content_html,
        faqs: Array.isArray(data.faqs) ? data.faqs : [],
        internalLinks: Array.isArray(data.internal_links) ? data.internal_links : [],
        seoTitle: data.seo_title || data.title,
        metaDescription: data.meta_description || data.excerpt || "",
        canonicalUrl: data.canonical_url || `https://www.vayloai.online/blog/${data.slug}`,
      };
    }
  } catch {
    // DB not yet migrated; fall through to local Phase 5 draft preview
  }

  if (!draftView) {
    const localDraft = PHASE5_DRAFT_ARTICLES.find((d) => d.slug === params.slug);
    if (localDraft) {
      const catMeta = getCategoryMeta(localDraft.categorySlug);
      draftView = {
        slug: localDraft.slug,
        title: localDraft.title,
        excerpt: localDraft.excerpt,
        categorySlug: localDraft.categorySlug,
        categoryName: catMeta.name,
        author:
          localDraft.authorSlug === "diwanshu"
            ? "Diwanshu"
            : localDraft.authorSlug === "vayloai-engineering"
              ? "VayloAI Engineering Team"
              : "VayloAI Editorial",
        status: "draft",
        image: localDraft.featuredImageUrl,
        imageAlt: localDraft.featuredImageAlt,
        readTime: `${localDraft.readingTimeMinutes} min read`,
        contentHtml: localDraft.contentHtml,
        faqs: localDraft.faqs,
        internalLinks: localDraft.internalLinks,
        seoTitle: localDraft.seoTitle,
        metaDescription: localDraft.metaDescription,
        canonicalUrl: `https://www.vayloai.online/blog/${localDraft.slug}`,
      };
    }
  }

  if (!draftView) {
    notFound();
  }

  const cleanHtml = sanitizeArticleHtml(draftView.contentHtml);
  const { htmlWithIds, headings } = extractHeadingsAndInjectIds(cleanHtml);

  return (
    <div className="min-h-screen bg-white text-neutral-950 -my-8 -mx-4 sm:-mx-6 lg:-mx-8">
      <div className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-semibold">
            <Eye className="w-4 h-4" />
            ADMIN DRAFT PREVIEW · Status: <span className="uppercase">{draftView.status}</span> · Not publicly indexed
          </div>
          <Link
            href="/admin/blog"
            className="inline-flex items-center gap-1 font-bold underline hover:text-amber-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Editorial CMS
          </Link>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50 text-xs space-y-1 text-neutral-700">
          <p><strong>SEO Title:</strong> {draftView.seoTitle}</p>
          <p><strong>Meta Description:</strong> {draftView.metaDescription}</p>
          <p><strong>Canonical URL:</strong> {draftView.canonicalUrl}</p>
        </div>

        <header className="space-y-4">
          <div className="flex items-center gap-3 text-xs">
            <span className="px-3 py-1 rounded-full bg-neutral-950 text-white font-semibold uppercase tracking-wider text-[10px]">
              {draftView.categoryName}
            </span>
            <span className="text-neutral-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {draftView.readTime}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-neutral-950 leading-tight">
            {draftView.title}
          </h1>
          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
            {draftView.excerpt}
          </p>
          <div className="flex items-center gap-3 py-3 border-y border-neutral-200 text-xs text-neutral-600">
            <span className="font-bold text-neutral-950">{draftView.author}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Unpublished Draft
            </span>
          </div>
        </header>

        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
          <Image
            src={draftView.image}
            alt={draftView.imageAlt}
            width={1200}
            height={675}
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="h-full w-full object-cover"
          />
        </div>

        {headings.length > 0 && (
          <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50 text-xs space-y-2">
            <p className="font-bold uppercase tracking-wider text-neutral-900">Table of Contents</p>
            <ul className="space-y-1 text-neutral-700">
              {headings.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`} className="hover:underline">
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div
          className="max-w-[68ch] text-neutral-800 text-base leading-[1.75] space-y-5 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-neutral-950 [&_h2]:pt-6 [&_h2]:border-b [&_h2]:border-neutral-200 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_table]:block [&_table]:overflow-x-auto [&_table]:border-collapse [&_th]:border [&_th]:border-neutral-300 [&_th]:bg-neutral-100 [&_th]:p-2 [&_td]:border [&_td]:border-neutral-200 [&_td]:p-2 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: htmlWithIds }}
        />

        {draftView.internalLinks.length > 0 && (
          <section className="p-5 rounded-xl border border-neutral-200 bg-neutral-50 space-y-2 max-w-[68ch]">
            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-900">
              Planned Internal Links
            </h2>
            <ul className="space-y-1 text-xs">
              {draftView.internalLinks.map((l, i) => (
                <li key={i}>
                  <span className="font-semibold">{l.label}</span> — <code>{l.href}</code>
                </li>
              ))}
            </ul>
          </section>
        )}

        {draftView.faqs.length > 0 && (
          <section className="pt-6 border-t border-neutral-200 space-y-3 max-w-[68ch]">
            <h2 className="text-xl font-bold text-neutral-950">FAQs</h2>
            {draftView.faqs.map((f, i) => (
              <div key={i} className="p-4 rounded-xl border border-neutral-200 bg-neutral-50 space-y-1">
                <p className="font-bold text-sm text-neutral-950">{f.question}</p>
                <p className="text-xs text-neutral-700">{f.answer}</p>
              </div>
            ))}
          </section>
        )}
      </article>
    </div>
  );
}
