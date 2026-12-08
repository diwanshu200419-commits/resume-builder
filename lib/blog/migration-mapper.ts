import "server-only";
import { BLOG_POSTS, type BlogPost } from "@/lib/blog";
import { PHASE5_DRAFT_ARTICLES, type Phase5DraftArticle } from "@/lib/blog/phase5-drafts";
import { PHASE7_2027_DRAFT_ARTICLES } from "@/lib/blog/phase7-2027-drafts";
import { PHASE8_VIRAL_DRAFT_ARTICLES } from "@/lib/blog/phase8-viral-drafts";
import { createServiceClient } from "@/lib/supabase/server";
import { calculateReadingTime, countArticleWords, sanitizeArticleHtml } from "@/lib/blog/sanitize";
import type { CanonicalCategorySlug } from "@/lib/blog/types";

/**
 * Maps legacy static blog categories/tags/slugs to the 5 global editorial categories:
 * ai-tools | software | technology | comparisons | tutorials
 */
export function mapLegacyPostToCategory(post: BlogPost): CanonicalCategorySlug {
  if (post.categorySlug) return post.categorySlug;
  const slug = post.slug.toLowerCase();
  const tag = post.tag.toLowerCase();
  const cat = (post.category || "").toLowerCase();

  if (slug.includes("vs") || slug.includes("comparison") || slug.includes("fresher-off-campus")) {
    return "comparisons";
  }
  if (cat === "ai" || tag.includes("ai") || slug.includes("ai-tools") || slug.includes("ai-resume-writing")) {
    return "ai-tools";
  }
  if (
    cat === "system-design" ||
    slug.includes("generative-engine-optimization") ||
    slug.includes("remote-job") ||
    cat === "jobs"
  ) {
    return "technology";
  }
  if (cat === "coding" || tag.includes("react") || tag.includes("backend") || tag.includes("sql")) {
    return "software";
  }
  return "tutorials";
}

export function mapLegacyAuthorToSlug(authorName: string): string {
  const lower = (authorName || "").toLowerCase();
  if (lower.includes("diwanshu")) return "diwanshu";
  if (
    lower.includes("engineering") ||
    lower.includes("architect") ||
    lower.includes("frontend") ||
    lower.includes("backend") ||
    lower.includes("research lab") ||
    lower.includes("analytics")
  ) {
    return "vayloai-engineering";
  }
  return "vayloai-editorial";
}

function safeParseDateIso(dateStr?: string): string {
  if (!dateStr) return new Date().toISOString();
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

export interface SeedMigrationResult {
  totalStatic: number;
  inserted: number;
  skippedExisting: number;
  skippedIncomplete: number;
  errors: string[];
}

/**
 * Idempotently migrates static posts from lib/blog.ts into Supabase blog_posts.
 * - Preserves original slugs, titles, sanitized HTML content, keywords, and FAQs.
 * - Prevents duplicate insertion by checking existing slugs first.
 * - Only publishes posts meeting minimum word-count & metadata completeness (>= 80 words);
 *   incomplete items are stored as 'draft' or skipped if missing title/slug.
 */
export async function migrateStaticBlogPostsToSupabase(): Promise<SeedMigrationResult> {
  const supabase = await createServiceClient();

  const result: SeedMigrationResult = {
    totalStatic: BLOG_POSTS.length,
    inserted: 0,
    skippedExisting: 0,
    skippedIncomplete: 0,
    errors: [],
  };

  // Load categories & authors lookup maps
  const [{ data: categories, error: catErr }, { data: authors, error: authErr }, { data: existingPosts, error: existingErr }] =
    await Promise.all([
      supabase.from("blog_categories").select("id, slug"),
      supabase.from("blog_authors").select("id, slug"),
      supabase.from("blog_posts").select("slug"),
    ]);

  if (catErr || authErr || existingErr) {
    throw new Error(
      `CMS tables not ready: ${catErr?.message || authErr?.message || existingErr?.message}`
    );
  }

  const categoryMap = new Map<string, string>((categories || []).map((c) => [c.slug, c.id]));
  const authorMap = new Map<string, string>((authors || []).map((a) => [a.slug, a.id]));
  const existingSlugs = new Set<string>((existingPosts || []).map((p) => p.slug));

  const fallbackCategoryId = categoryMap.get("tutorials") || categories?.[0]?.id;
  const fallbackAuthorId = authorMap.get("vayloai-editorial") || authors?.[0]?.id;

  if (!fallbackCategoryId || !fallbackAuthorId) {
    throw new Error("Missing seeded blog_categories or blog_authors in database.");
  }

  for (const post of BLOG_POSTS) {
    if (!post.slug || !post.title) {
      result.skippedIncomplete++;
      continue;
    }

    if (existingSlugs.has(post.slug)) {
      result.skippedExisting++;
      continue;
    }

    const cleanHtml = sanitizeArticleHtml(post.content);
    const words = countArticleWords(cleanHtml);
    if (words < 40) {
      result.skippedIncomplete++;
      continue;
    }

    const targetCatSlug = mapLegacyPostToCategory(post);
    const targetAuthorSlug = mapLegacyAuthorToSlug(post.author);
    const categoryId = categoryMap.get(targetCatSlug) || fallbackCategoryId;
    const authorId = authorMap.get(targetAuthorSlug) || fallbackAuthorId;

    const publishedAt = safeParseDateIso(post.date);
    const updatedAt = safeParseDateIso(post.dateModified || post.date);
    const status = words >= 80 && post.description.trim().length >= 20 ? "published" : "draft";

    const { error: insertErr } = await supabase.from("blog_posts").insert({
      slug: post.slug,
      title: post.title,
      excerpt: post.description,
      content_html: cleanHtml,
      category_id: categoryId,
      author_id: authorId,
      featured_image_url: post.image || null,
      featured_image_alt: post.image ? post.title : null,
      status,
      published_at: status === "published" ? publishedAt : null,
      seo_title: post.title,
      meta_description: post.description.slice(0, 160),
      canonical_url: `https://www.vayloai.online/blog/${post.slug}`,
      keywords: post.keywords || [],
      faqs: post.faqs || [],
      internal_links: [],
      reading_time_minutes: calculateReadingTime(cleanHtml),
      is_featured: post.slug === BLOG_POSTS[0]?.slug,
      created_at: publishedAt,
      updated_at: updatedAt,
    });

    if (insertErr) {
      result.errors.push(`${post.slug}: ${insertErr.message}`);
    } else {
      existingSlugs.add(post.slug);
      result.inserted++;
    }
  }

  return result;
}

/**
 * Idempotently seeds any draft pack into Supabase strictly as DRAFTS
 * (status = 'draft', published_at = NULL). Never auto-publishes.
 */
async function seedDraftPackToSupabase(
  draftArticles: Phase5DraftArticle[]
): Promise<SeedMigrationResult> {
  const supabase = await createServiceClient();

  const result: SeedMigrationResult = {
    totalStatic: draftArticles.length,
    inserted: 0,
    skippedExisting: 0,
    skippedIncomplete: 0,
    errors: [],
  };

  const [{ data: categories, error: catErr }, { data: authors, error: authErr }, { data: existingPosts, error: existingErr }] =
    await Promise.all([
      supabase.from("blog_categories").select("id, slug"),
      supabase.from("blog_authors").select("id, slug"),
      supabase.from("blog_posts").select("slug"),
    ]);

  if (catErr || authErr || existingErr) {
    throw new Error(
      `CMS tables not ready: ${catErr?.message || authErr?.message || existingErr?.message}`
    );
  }

  const categoryMap = new Map<string, string>((categories || []).map((c) => [c.slug, c.id]));
  const authorMap = new Map<string, string>((authors || []).map((a) => [a.slug, a.id]));
  const existingSlugs = new Set<string>((existingPosts || []).map((p) => p.slug));

  const fallbackCategoryId = categoryMap.get("tutorials") || categories?.[0]?.id;
  const fallbackAuthorId = authorMap.get("vayloai-editorial") || authors?.[0]?.id;

  if (!fallbackCategoryId || !fallbackAuthorId) {
    throw new Error("Missing seeded blog_categories or blog_authors in database.");
  }

  for (const draft of draftArticles) {
    if (existingSlugs.has(draft.slug)) {
      result.skippedExisting++;
      continue;
    }

    const categoryId = categoryMap.get(draft.categorySlug) || fallbackCategoryId;
    const authorId = authorMap.get(draft.authorSlug) || fallbackAuthorId;

    const { error: insertErr } = await supabase.from("blog_posts").insert({
      id: draft.id,
      slug: draft.slug,
      title: draft.title,
      excerpt: draft.excerpt,
      content_html: draft.contentHtml,
      category_id: categoryId,
      author_id: authorId,
      featured_image_url: draft.featuredImageUrl,
      featured_image_alt: draft.featuredImageAlt,
      status: "draft",
      published_at: null,
      seo_title: draft.seoTitle,
      meta_description: draft.metaDescription,
      canonical_url: `https://www.vayloai.online/blog/${draft.slug}`,
      keywords: draft.keywords,
      faqs: draft.faqs,
      internal_links: draft.internalLinks,
      reading_time_minutes: draft.readingTimeMinutes,
      is_featured: false,
    });

    if (insertErr) {
      result.errors.push(`${draft.slug}: ${insertErr.message}`);
    } else {
      existingSlugs.add(draft.slug);
      result.inserted++;
    }
  }

  return result;
}

export async function seedPhase5DraftsToSupabase(): Promise<SeedMigrationResult> {
  return seedDraftPackToSupabase(PHASE5_DRAFT_ARTICLES);
}

export async function seedPhase7DraftsToSupabase(): Promise<SeedMigrationResult> {
  return seedDraftPackToSupabase(PHASE7_2027_DRAFT_ARTICLES);
}

export async function seedPhase8DraftsToSupabase(): Promise<SeedMigrationResult> {
  return seedDraftPackToSupabase(PHASE8_VIRAL_DRAFT_ARTICLES);
}
