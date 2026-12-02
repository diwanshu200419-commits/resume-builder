import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { CategorySchema, resolveSafeSlug } from "@/lib/blog/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("blog_categories")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, categories: data || [] });
  } catch (err: any) {
    console.error("[Admin Blog Categories GET]:", err);
    return NextResponse.json({ error: "Failed to load categories" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  try {
    const body = await request.json().catch(() => null);
    const parsed = CategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const cleanSlug = resolveSafeSlug(d.slug, d.name);
    const supabase = await createServiceClient();

    const { data, error } = await supabase
      .from("blog_categories")
      .insert({
        slug: cleanSlug,
        name: d.name,
        description: d.description,
        seo_title: d.seo_title || `${d.name} | VayloAI`,
        seo_description: d.seo_description || d.description || null,
        sort_order: d.sort_order,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.code === "23505" ? "Category slug already exists" : error.message },
        { status: error.code === "23505" ? 409 : 400 }
      );
    }

    return NextResponse.json({ success: true, category: data }, { status: 201 });
  } catch (err: any) {
    console.error("[Admin Blog Categories POST]:", err);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  try {
    const body = await request.json().catch(() => null);
    const parsed = CategorySchema.partial().extend({ id: CategorySchema.shape.id.unwrap() }).safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const { id, ...rest } = parsed.data;
    const updatePayload: Record<string, any> = { ...rest };
    if (rest.slug && rest.name) updatePayload.slug = resolveSafeSlug(rest.slug, rest.name);

    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("blog_categories")
      .update(updatePayload)
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true, category: data });
  } catch (err: any) {
    console.error("[Admin Blog Categories PATCH]:", err);
    return NextResponse.json({ error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing category id" }, { status: 400 });

  try {
    const supabase = await createServiceClient();
    const { error } = await supabase.from("blog_categories").delete().eq("id", id);
    if (error) {
      return NextResponse.json(
        {
          error:
            error.code === "23503"
              ? "Cannot delete category while articles are assigned to it."
              : error.message,
        },
        { status: error.code === "23503" ? 409 : 400 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[Admin Blog Categories DELETE]:", err);
    return NextResponse.json({ error: "Failed to delete category" }, { status: 500 });
  }
}
