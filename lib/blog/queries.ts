import "server-only";
import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import { BLOG_POSTS, getBlogPostBySlug, type BlogPost } from "@/lib/blog";
import { PHASE5_DRAFT_ARTICLES } from "@/lib/blog/phase5-drafts";
import { PHASE8_VIRAL_ARTICLES } from "@/lib/blog/phase8-viral-data.mjs";
import { mapLegacyPostToCategory } from "@/lib/blog/migration-mapper";
import { calculateReadingTime, sanitizeArticleHtml } from "@/lib/blog/sanitize";
import { EDITORIAL_CATEGORY_LIST, getCategoryMeta } from "@/lib/blog/categories";
import { ARTICLE_COVER_MAP, GENERIC_CATEGORY_COVER_PATHS } from "@/lib/blog/covers";
import type { BlogFaqItem, BlogInternalLink, PublicBlogPostView } from "@/lib/blog/types";

interface ArticleSupplementMeta {
  description?: string;
  keywords: string[];
  faqs: BlogFaqItem[];
  internalLinks: BlogInternalLink[];
}

const ARTICLE_SUPPLEMENT_MAP = new Map<string, ArticleSupplementMeta>();
for (const p of BLOG_POSTS) {
  ARTICLE_SUPPLEMENT_MAP.set(p.slug, {
    description: p.description,
    keywords: p.keywords || [],
    faqs: p.faqs || [],
    internalLinks: p.internalLinks || [],
  });
}
for (const d of [...PHASE5_DRAFT_ARTICLES, ...PHASE8_VIRAL_ARTICLES]) {
  ARTICLE_SUPPLEMENT_MAP.set(d.slug, {
    description: d.metaDescription || d.excerpt,
    keywords: d.keywords || [],
    faqs: d.faqs || [],
    internalLinks: d.internalLinks || [],
  });
}

const CATEGORY_LABELS: Record<string, string> = {
  "ai-tools": "AI Tools",
  software: "Software",
  technology: "Technology",
  comparisons: "Comparisons",
  tutorials: "Tutorials",
};

function createPublicReadClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!url || !anonKey) return null;

  return createSupabaseJsClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function formatReadableDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function staticPostToPublicView(post: BlogPost): PublicBlogPostView {
  const catSlug = post.categorySlug || mapLegacyPostToCategory(post);
  const readMins = calculateReadingTime(post.content);
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    tag: post.tag,
    categorySlug: catSlug,
    categoryName: CATEGORY_LABELS[catSlug] || "Tutorials",
    author: post.author,
    date: post.date,
    dateModified: post.dateModified || post.date,
    readTime: post.readTime || `${readMins} min read`,
    readingTimeMinutes: readMins,
    keywords: post.keywords || [],
    image: post.image,
    imageAlt: post.imageAlt,
    seoTitle: post.seoTitle || post.title,
    canonicalUrl: `https://www.vayloai.online/blog/${post.slug}`,
    faqs: post.faqs || [],
    internalLinks: post.internalLinks || [],
    content: sanitizeArticleHtml(post.content),
    source: "static",
  };
}

function dbRowToPublicView(row: any): PublicBlogPostView {
  const cat = row.category || {};
  const author = row.author || {};
  const publishedIso = row.published_at || row.created_at;
  const updatedIso = row.updated_at || publishedIso;
  const mins = row.reading_time_minutes || calculateReadingTime(row.content_html || "");
  const fallback = ARTICLE_SUPPLEMENT_MAP.get(row.slug);

  const rowKeywords = Array.isArray(row.keywords) ? row.keywords : [];
  const rowFaqs = Array.isArray(row.faqs) ? row.faqs : [];
  const rowLinks = Array.isArray(row.internal_links) ? row.internal_links : [];

  return {
    slug: row.slug,
    title: row.title,
    description: row.meta_description || row.excerpt || fallback?.description || "",
    tag: cat.name || "Editorial",
    categorySlug: cat.slug || "tutorials",
    categoryName: cat.name || "Tutorials",
    author: author.name || "VayloAI Editorial",
    authorRole: author.role_title || undefined,
    authorBio: author.bio || undefined,
    date: formatReadableDate(publishedIso),
    dateModified: formatReadableDate(updatedIso),
    readTime: `${mins} min read`,
    readingTimeMinutes: mins,
    keywords: rowKeywords.length > 0 ? rowKeywords : (fallback?.keywords || []),
    image: row.featured_image_url || undefined,
    imageAlt: row.featured_image_alt || undefined,
    seoTitle: row.seo_title || row.title,
    canonicalUrl: row.canonical_url || `https://www.vayloai.online/blog/${row.slug}`,
    faqs: rowFaqs.length > 0 ? rowFaqs : (fallback?.faqs || []),
    internalLinks: rowLinks.length > 0 ? rowLinks : (fallback?.internalLinks || []),
    content: sanitizeArticleHtml(row.content_html || ""),
    isFeatured: Boolean(row.is_featured),
    source: "cms",
  };
}

/**
 * Returns published public blog posts (status === 'published' AND published_at <= NOW()).
 * Falls back cleanly to static lib/blog.ts posts if Supabase CMS is not yet migrated/available.
 */
export async function getPublishedBlogPosts(): Promise<PublicBlogPostView[]> {
  try {
    const supabase = createPublicReadClient();
    if (!supabase) {
      return BLOG_POSTS.map(staticPostToPublicView);
    }

    const nowIso = new Date().toISOString();
    const { data, error } = await supabase
      .from("blog_posts")
      .select(
        `
        id, slug, title, excerpt, content_html, featured_image_url, featured_image_alt,
        status, published_at, seo_title, meta_description, canonical_url, keywords,
        faqs, internal_links, reading_time_minutes, is_featured, created_at, updated_at,
        category:blog_categories(id, slug, name),
        author:blog_authors(id, slug, name, role_title, bio)
      `
      )
      .eq("status", "published")
      .not("published_at", "is", null)
      .lte("published_at", nowIso)
      .order("is_featured", { ascending: false })
      .order("published_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return BLOG_POSTS.map(staticPostToPublicView);
    }

    // Merge DB posts with any unmigrated static posts so no legacy URL disappears during rollout
    const dbPosts = data.map(dbRowToPublicView);
    const dbSlugs = new Set(dbPosts.map((p) => p.slug));
    const remainingStatic = BLOG_POSTS.filter((p) => !dbSlugs.has(p.slug)).map(
      staticPostToPublicView
    );
    return [...dbPosts, ...remainingStatic];
  } catch {
    return BLOG_POSTS.map(staticPostToPublicView);
  }
}

/**
 * Returns a single published article by slug (strictly enforcing status='published' & published_at <= NOW()).
 * Never exposes draft, future-scheduled, or archived articles from DB.
 */
export async function getPublishedBlogPostBySlug(
  slug: string
): Promise<PublicBlogPostView | null> {
  try {
    const supabase = createPublicReadClient();
    if (supabase) {
      const nowIso = new Date().toISOString();
      const { data, error } = await supabase
        .from("blog_posts")
        .select(
          `
          id, slug, title, excerpt, content_html, featured_image_url, featured_image_alt,
          status, published_at, seo_title, meta_description, canonical_url, keywords,
          faqs, internal_links, reading_time_minutes, is_featured, created_at, updated_at,
          category:blog_categories(id, slug, name),
          author:blog_authors(id, slug, name, role_title, bio)
        `
        )
        .eq("slug", slug)
        .maybeSingle();

      if (!error && data) {
        const isPublished =
          data.status === "published" &&
          Boolean(data.published_at) &&
          new Date(data.published_at).getTime() <= new Date(nowIso).getTime();

        if (!isPublished) {
          return null;
        }
        return dbRowToPublicView(data);
      }
    }
  } catch {
    // Fallback to static archive below if DB is unavailable
  }

  const staticPost = getBlogPostBySlug(slug);
  return staticPost ? staticPostToPublicView(staticPost) : null;
}

/**
 * Checks if a post is strictly publicly visible given status & published_at timestamp.
 * Used in unit tests and server guards.
 */
export function isPostPubliclyVisible(
  status: string,
  publishedAt: string | null | undefined,
  now: Date = new Date()
): boolean {
  if (status !== "published" || !publishedAt) return false;
  const ts = new Date(publishedAt).getTime();
  if (Number.isNaN(ts)) return false;
  return ts <= now.getTime();
}

export function resolveArticleImage(post: PublicBlogPostView): { src: string; alt: string } {
  const isCustomUploadedImage = Boolean(post.image && !GENERIC_CATEGORY_COVER_PATHS.has(post.image));
  if (isCustomUploadedImage && post.image) {
    return { src: post.image, alt: post.imageAlt || post.title };
  }
  const uniqueCover = ARTICLE_COVER_MAP[post.slug];
  if (uniqueCover) {
    return {
      src: uniqueCover,
      alt: post.imageAlt || `${post.title} — ${post.categoryName} editorial cover`,
    };
  }
  if (post.image) {
    return { src: post.image, alt: post.imageAlt || post.title };
  }
  const cat = getCategoryMeta(post.categorySlug);
  return { src: cat.defaultImage, alt: `${post.title} — ${cat.name} editorial cover` };
}

export function filterPublishedPosts(
  posts: PublicBlogPostView[],
  query?: string,
  categorySlug?: string
): PublicBlogPostView[] {
  const q = (query || "").replace(/^#+/, "").toLowerCase().trim();
  return posts.filter((post) => {
    if (categorySlug && post.categorySlug !== categorySlug) return false;
    if (!q) return true;
    return (
      post.title.toLowerCase().includes(q) ||
      post.description.toLowerCase().includes(q) ||
      post.categoryName.toLowerCase().includes(q) ||
      post.categorySlug.toLowerCase().includes(q) ||
      post.keywords.some((k) => k.toLowerCase().includes(q))
    );
  });
}

export function paginatePosts<T>(
  items: T[],
  requestedPage: number,
  perPage = 9
): {
  items: T[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
} {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const safePage = Math.min(Math.max(1, Math.floor(requestedPage || 1)), totalPages);
  const start = (safePage - 1) * perPage;
  return {
    items: items.slice(start, start + perPage),
    currentPage: safePage,
    totalPages,
    totalItems,
  };
}

export async function getPublishedPostsByCategory(
  categorySlug: string
): Promise<PublicBlogPostView[]> {
  const all = await getPublishedBlogPosts();
  return all.filter((p) => p.categorySlug === categorySlug);
}

export async function getCategoryCounts(): Promise<
  Array<{ slug: string; name: string; tagline: string; description: string; count: number; defaultImage: string }>
> {
  const all = await getPublishedBlogPosts();
  const countMap = new Map<string, number>();
  for (const post of all) {
    countMap.set(post.categorySlug, (countMap.get(post.categorySlug) || 0) + 1);
  }
  return EDITORIAL_CATEGORY_LIST.map((cat) => ({
    slug: cat.slug,
    name: cat.name,
    tagline: cat.tagline,
    description: cat.description,
    defaultImage: cat.defaultImage,
    count: countMap.get(cat.slug) || 0,
  }));
}

export function getRelatedPublishedPosts(
  target: PublicBlogPostView,
  allPosts: PublicBlogPostView[],
  limit = 3
): PublicBlogPostView[] {
  const targetKeywords = new Set(target.keywords.map((k) => k.toLowerCase()));

  return allPosts
    .filter((p) => p.slug !== target.slug)
    .map((candidate) => {
      let score = 0;
      if (candidate.categorySlug === target.categorySlug) score += 4;
      for (const kw of candidate.keywords) {
        if (targetKeywords.has(kw.toLowerCase())) score += 2;
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.candidate);
}
