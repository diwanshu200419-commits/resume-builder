import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { checkAdminRateLimit } from "@/lib/admin/rate-limit";
import { createServiceClient } from "@/lib/supabase/server";
import { calculateReadingTime, sanitizeArticleHtml } from "@/lib/blog/sanitize";
import { CreateBlogPostSchema, resolveSafeSlug } from "@/lib/blog/validation";
import {
  migrateStaticBlogPostsToSupabase,
  seedPhase5DraftsToSupabase,
  seedPhase7DraftsToSupabase,
  seedPhase8DraftsToSupabase,
} from "@/lib/blog/migration-mapper";
import { notifyIndexNow } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const categoryId = searchParams.get("category_id");
    const queryText = (searchParams.get("q") || "").trim();

    const supabase = await createServiceClient();

    let postsQuery = supabase
      .from("blog_posts")
      .select(
        `
        *,
        category:blog_categories(id, slug, name),
        author:blog_authors(id, slug, name, role_title)
      `
      )
      .order("updated_at", { ascending: false });

    if (status && ["draft", "scheduled", "published", "archived"].includes(status)) {
      postsQuery = postsQuery.eq("status", status);
    }
    if (categoryId) {
      postsQuery = postsQuery.eq("category_id", categoryId);
    }
    if (queryText) {
      postsQuery = postsQuery.or(`title.ilike.%${queryText}%,slug.ilike.%${queryText}%`);
    }

    const [
      { data: posts, error: postsErr },
      { data: categories, error: catErr },
      { data: authors, error: authErr },
    ] = await Promise.all([
      postsQuery,
      supabase.from("blog_categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("blog_authors").select("*").order("name", { ascending: true }),
    ]);

    if (postsErr || catErr || authErr) {
      const msg = postsErr?.message || catErr?.message || authErr?.message || "Query error";
      const migrationPending = msg.includes("does not exist") || msg.includes("relation");
      return NextResponse.json(
        {
          error: migrationPending
            ? "Blog CMS tables are not created yet. Run supabase/migrations/20261202_editorial_blog_cms.sql first."
            : msg,
          migrationPending,
        },
        { status: migrationPending ? 503 : 500 }
      );
    }

    return NextResponse.json({
      success: true,
      posts: posts || [],
      categories: categories || [],
      authors: authors || [],
    });
  } catch (err: any) {
    console.error("[Admin Blog Posts GET]:", err);
    return NextResponse.json({ error: "Failed to load CMS posts" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  const clientIp = request.headers.get("x-forwarded-for") || admin.userId;
  const rateCheck = checkAdminRateLimit(clientIp);
  if (!rateCheck.allowed) {
    return NextResponse.json({ error: "Too many admin requests" }, { status: 429 });
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Malformed JSON request body" }, { status: 400 });
    }

    // Optional idempotent legacy or Phase 5 draft migration actions from admin CMS
    if (body.action === "seed_legacy") {
      const seedResult = await migrateStaticBlogPostsToSupabase();
      return NextResponse.json({ success: true, seedResult });
    }
    if (body.action === "seed_phase5_drafts") {
      const seedResult = await seedPhase5DraftsToSupabase();
      return NextResponse.json({ success: true, seedResult });
    }
    if (body.action === "seed_phase7_drafts") {
      const seedResult = await seedPhase7DraftsToSupabase();
      return NextResponse.json({ success: true, seedResult });
    }
    if (body.action === "seed_phase8_drafts") {
      const seedResult = await seedPhase8DraftsToSupabase();
      return NextResponse.json({ success: true, seedResult });
    }

    const parsed = CreateBlogPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const cleanSlug = resolveSafeSlug(data.slug, data.title);
    const sanitizedContent = sanitizeArticleHtml(data.content_html);
    if (!sanitizedContent || sanitizedContent.length < 20) {
      return NextResponse.json(
        { error: "Article body contains insufficient valid HTML content after sanitization." },
        { status: 400 }
      );
    }

    const readingTimeMinutes = calculateReadingTime(sanitizedContent);
    const resolvedPublishedAt =
      data.status === "published"
        ? data.published_at || new Date().toISOString()
        : data.published_at || null;

    const supabase = await createServiceClient();

    const { data: created, error: insertErr } = await supabase
      .from("blog_posts")
      .insert({
        slug: cleanSlug,
        title: data.title,
        excerpt: data.excerpt,
        content_html: sanitizedContent,
        category_id: data.category_id,
        author_id: data.author_id,
        featured_image_url: data.featured_image_url ?? null,
        featured_image_alt: data.featured_image_url ? data.featured_image_alt : null,
        status: data.status,
        published_at: resolvedPublishedAt,
        seo_title: data.seo_title || data.title,
        meta_description: data.meta_description || data.excerpt.slice(0, 160) || null,
        canonical_url: data.canonical_url || `https://www.vayloai.online/blog/${cleanSlug}`,
        keywords: data.keywords,
        faqs: data.faqs,
        internal_links: data.internal_links,
        reading_time_minutes: readingTimeMinutes,
        is_featured: data.is_featured,
      })
      .select()
      .single();

    if (insertErr) {
      const isDuplicate = insertErr.code === "23505";
      return NextResponse.json(
        {
          error: isDuplicate
            ? `Slug "${cleanSlug}" already exists. Choose a unique slug.`
            : insertErr.message,
        },
        { status: isDuplicate ? 409 : 400 }
      );
    }

    if (created?.status === "published" && created?.slug) {
      revalidatePath("/blog");
      revalidatePath(`/blog/${created.slug}`);
      revalidatePath("/sitemap.xml");
      await notifyIndexNow([`/blog/${created.slug}`, "/blog", "/sitemap.xml"]);
    }

    return NextResponse.json({ success: true, post: created }, { status: 201 });
  } catch (err: any) {
    console.error("[Admin Blog Posts POST]:", err);
    return NextResponse.json({ error: "Failed to create blog post" }, { status: 500 });
  }
}
