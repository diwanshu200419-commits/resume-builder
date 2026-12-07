import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { checkAdminRateLimit } from "@/lib/admin/rate-limit";
import { createServiceClient } from "@/lib/supabase/server";
import { calculateReadingTime, sanitizeArticleHtml } from "@/lib/blog/sanitize";
import { resolveSafeSlug, UpdateBlogPostSchema } from "@/lib/blog/validation";
import { notifyIndexNow } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  if (!UUID_REGEX.test(params.id)) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  try {
    const supabase = await createServiceClient();
    const { data: post, error } = await supabase
      .from("blog_posts")
      .select(
        `
        *,
        category:blog_categories(id, slug, name),
        author:blog_authors(id, slug, name, role_title)
      `
      )
      .eq("id", params.id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!post) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, post });
  } catch (err: any) {
    console.error("[Admin Blog Post GET]:", err);
    return NextResponse.json({ error: "Failed to fetch article" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  if (!UUID_REGEX.test(params.id)) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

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

    const parsed = UpdateBlogPostSchema.safeParse(body);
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
    const supabase = await createServiceClient();

    const { data: existing, error: fetchErr } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("id", params.id)
      .maybeSingle();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const updatePayload: Record<string, any> = {};

    if (data.title !== undefined) updatePayload.title = data.title;
    if (data.slug !== undefined) {
      updatePayload.slug = resolveSafeSlug(data.slug, data.title || existing.title);
    }
    if (data.excerpt !== undefined) updatePayload.excerpt = data.excerpt;
    if (data.content_html !== undefined) {
      const sanitized = sanitizeArticleHtml(data.content_html);
      if (!sanitized || sanitized.length < 20) {
        return NextResponse.json(
          { error: "Article body contains insufficient valid HTML after sanitization." },
          { status: 400 }
        );
      }
      updatePayload.content_html = sanitized;
      updatePayload.reading_time_minutes = calculateReadingTime(sanitized);
    }
    if (data.category_id !== undefined) updatePayload.category_id = data.category_id;
    if (data.author_id !== undefined) updatePayload.author_id = data.author_id;

    if (data.featured_image_url !== undefined) {
      const finalAlt =
        data.featured_image_alt !== undefined
          ? data.featured_image_alt
          : existing.featured_image_alt;
      if (data.featured_image_url && !finalAlt?.trim()) {
        return NextResponse.json(
          { error: "Descriptive alt text is required whenever a featured image is set." },
          { status: 400 }
        );
      }
      updatePayload.featured_image_url = data.featured_image_url;
      updatePayload.featured_image_alt = data.featured_image_url ? finalAlt : null;
    } else if (data.featured_image_alt !== undefined) {
      updatePayload.featured_image_alt = data.featured_image_alt;
    }

    if (data.status !== undefined) {
      updatePayload.status = data.status;
      if (data.status === "published" && !data.published_at && !existing.published_at) {
        updatePayload.published_at = new Date().toISOString();
      }
    }
    if (data.published_at !== undefined) {
      updatePayload.published_at = data.published_at;
    }
    if (data.seo_title !== undefined) updatePayload.seo_title = data.seo_title;
    if (data.meta_description !== undefined) updatePayload.meta_description = data.meta_description;
    if (data.canonical_url !== undefined) updatePayload.canonical_url = data.canonical_url;
    if (data.keywords !== undefined) updatePayload.keywords = data.keywords;
    if (data.faqs !== undefined) updatePayload.faqs = data.faqs;
    if (data.internal_links !== undefined) updatePayload.internal_links = data.internal_links;
    if (data.is_featured !== undefined) updatePayload.is_featured = data.is_featured;

    const { data: updated, error: updateErr } = await supabase
      .from("blog_posts")
      .update(updatePayload)
      .eq("id", params.id)
      .select()
      .single();

    if (updateErr) {
      const isDuplicate = updateErr.code === "23505";
      return NextResponse.json(
        { error: isDuplicate ? "Slug already in use." : updateErr.message },
        { status: isDuplicate ? 409 : 400 }
      );
    }

    if (updated?.slug) {
      revalidatePath("/blog");
      revalidatePath(`/blog/${updated.slug}`);
      revalidatePath("/sitemap.xml");
    }
    if (updated?.status === "published" && updated?.slug) {
      await notifyIndexNow([`/blog/${updated.slug}`, "/blog", "/sitemap.xml"]);
    }

    return NextResponse.json({ success: true, post: updated });
  } catch (err: any) {
    console.error("[Admin Blog Post PATCH]:", err);
    return NextResponse.json({ error: "Failed to update article" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  if (!UUID_REGEX.test(params.id)) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  try {
    const supabase = await createServiceClient();
    const { error } = await supabase.from("blog_posts").delete().eq("id", params.id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[Admin Blog Post DELETE]:", err);
    return NextResponse.json({ error: "Failed to delete article" }, { status: 500 });
  }
}
