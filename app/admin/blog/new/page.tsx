import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";
import { ArticleEditorForm } from "@/components/admin/blog/ArticleEditorForm";
import type { BlogAuthorRecord, BlogCategoryRecord } from "@/lib/blog/types";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminBlogNewPage() {
  let categories: BlogCategoryRecord[] = [];
  let authors: BlogAuthorRecord[] = [];
  let dbError: string | null = null;

  try {
    const supabase = await createServiceClient();
    const [{ data: catData, error: catErr }, { data: authData, error: authErr }] =
      await Promise.all([
        supabase.from("blog_categories").select("*").order("sort_order", { ascending: true }),
        supabase.from("blog_authors").select("*").order("name", { ascending: true }),
      ]);

    if (catErr || authErr) {
      dbError = catErr?.message || authErr?.message || "Failed to load taxonomy";
    } else {
      categories = (catData || []) as BlogCategoryRecord[];
      authors = (authData || []) as BlogAuthorRecord[];
    }
  } catch (err: any) {
    dbError = err.message || "Supabase service configuration unavailable";
  }

  if (dbError || categories.length === 0 || authors.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-surface border border-border space-y-4">
        <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Editorial CMS
        </Link>
        <h1 className="text-xl font-bold text-text-primary">CMS Database Migration Required</h1>
        <p className="text-xs text-text-secondary">
          {dbError || "Categories or authors have not been seeded yet."} Run{" "}
          <code>supabase/migrations/20261202_editorial_blog_cms.sql</code> in Supabase SQL Editor first.
        </p>
      </div>
    );
  }

  return <ArticleEditorForm mode="create" categories={categories} authors={authors} />;
}
