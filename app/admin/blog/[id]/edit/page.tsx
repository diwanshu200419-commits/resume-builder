import Link from "next/link";
import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { ArticleEditorForm } from "@/components/admin/blog/ArticleEditorForm";
import type { BlogAuthorRecord, BlogCategoryRecord, BlogPostRecord } from "@/lib/blog/types";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminBlogEditPage({ params }: { params: { id: string } }) {
  let post: BlogPostRecord | null = null;
  let categories: BlogCategoryRecord[] = [];
  let authors: BlogAuthorRecord[] = [];
  let dbError: string | null = null;

  try {
    const supabase = await createServiceClient();
    const [
      { data: postData, error: postErr },
      { data: catData, error: catErr },
      { data: authData, error: authErr },
    ] = await Promise.all([
      supabase.from("blog_posts").select("*").eq("id", params.id).maybeSingle(),
      supabase.from("blog_categories").select("*").order("sort_order", { ascending: true }),
      supabase.from("blog_authors").select("*").order("name", { ascending: true }),
    ]);

    if (postErr || catErr || authErr) {
      dbError = postErr?.message || catErr?.message || authErr?.message || "Failed to load article";
    } else {
      post = (postData as BlogPostRecord | null) || null;
      categories = (catData || []) as BlogCategoryRecord[];
      authors = (authData || []) as BlogAuthorRecord[];
    }
  } catch (err: any) {
    dbError = err.message || "Supabase service configuration unavailable";
  }

  if (dbError) {
    return (
      <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-surface border border-border space-y-4">
        <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Editorial CMS
        </Link>
        <h1 className="text-xl font-bold text-text-primary">Unable to Load Article</h1>
        <p className="text-xs text-text-secondary">{dbError}</p>
      </div>
    );
  }

  if (!post) {
    notFound();
  }

  return (
    <ArticleEditorForm
      mode="edit"
      initialPost={post}
      categories={categories}
      authors={authors}
    />
  );
}
