import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { createServiceClient } from "@/lib/supabase/server";
import { AuthorSchema, resolveSafeSlug } from "@/lib/blog/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("blog_authors")
      .select("*")
      .order("name", { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, authors: data || [] });
  } catch (err: any) {
    console.error("[Admin Blog Authors GET]:", err);
    return NextResponse.json({ error: "Failed to load authors" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  try {
    const body = await request.json().catch(() => null);
    const parsed = AuthorSchema.safeParse(body);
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
      .from("blog_authors")
      .insert({
        profile_id: d.profile_id ?? null,
        slug: cleanSlug,
        name: d.name,
        role_title: d.role_title,
        bio: d.bio,
        avatar_url: d.avatar_url ?? null,
        social_links: d.social_links,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.code === "23505" ? "Author slug already exists" : error.message },
        { status: error.code === "23505" ? 409 : 400 }
      );
    }

    return NextResponse.json({ success: true, author: data }, { status: 201 });
  } catch (err: any) {
    console.error("[Admin Blog Authors POST]:", err);
    return NextResponse.json({ error: "Failed to create author" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  try {
    const body = await request.json().catch(() => null);
    const parsed = AuthorSchema.partial().extend({ id: AuthorSchema.shape.id.unwrap() }).safeParse(body);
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
      .from("blog_authors")
      .update(updatePayload)
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true, author: data });
  } catch (err: any) {
    console.error("[Admin Blog Authors PATCH]:", err);
    return NextResponse.json({ error: "Failed to update author" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const { error: authError, admin } = await requireAdmin();
  if (authError || !admin) return authError!;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing author id" }, { status: 400 });

  try {
    const supabase = await createServiceClient();
    const { error } = await supabase.from("blog_authors").delete().eq("id", id);
    if (error) {
      return NextResponse.json(
        {
          error:
            error.code === "23503"
              ? "Cannot delete author while articles are assigned to them."
              : error.message,
        },
        { status: error.code === "23503" ? 409 : 400 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[Admin Blog Authors DELETE]:", err);
    return NextResponse.json({ error: "Failed to delete author" }, { status: 500 });
  }
}
