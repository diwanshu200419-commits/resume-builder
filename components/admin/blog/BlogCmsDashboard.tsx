"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Edit,
  ExternalLink,
  FolderKanban,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type {
  BlogAuthorRecord,
  BlogCategoryRecord,
  BlogPostRecord,
  BlogPostStatus,
} from "@/lib/blog/types";

export function BlogCmsDashboard() {
  const [tab, setTab] = useState<"posts" | "categories" | "authors">("posts");
  const [posts, setPosts] = useState<BlogPostRecord[]>([]);
  const [categories, setCategories] = useState<BlogCategoryRecord[]>([]);
  const [authors, setAuthors] = useState<BlogAuthorRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [migrationPending, setMigrationPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<"all" | BlogPostStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [seeding, setSeeding] = useState(false);

  // Category creation state
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Author creation state
  const [authName, setAuthName] = useState("");
  const [authSlug, setAuthSlug] = useState("");
  const [authRole, setAuthRole] = useState("");
  const [authBio, setAuthBio] = useState("");

  const loadData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());

      const res = await fetch(`/api/admin/blog/posts?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        if (data.migrationPending) setMigrationPending(true);
        throw new Error(data.error || "Failed to load CMS data");
      }

      setMigrationPending(false);
      setPosts(data.posts || []);
      setCategories(data.categories || []);
      setAuthors(data.authors || []);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleTogglePublish = async (post: BlogPostRecord) => {
    const nextStatus: BlogPostStatus = post.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/blog/posts/${post.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setInfoMsg(`Updated "${post.title}" to ${nextStatus}.`);
      loadData();
    }
  };

  const handleDeletePost = async (post: BlogPostRecord) => {
    if (!window.confirm(`Delete article "${post.title}"?`)) return;
    const res = await fetch(`/api/admin/blog/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) {
      setInfoMsg(`Deleted "${post.title}".`);
      loadData();
    }
  };

  const handleSeedAction = async (
    action: "seed_legacy" | "seed_phase5_drafts" | "seed_phase7_drafts" | "seed_phase8_drafts"
  ) => {
    setSeeding(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/blog/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Seed failed");
      const r = data.seedResult;
      const actionLabel =
        action === "seed_phase8_drafts"
          ? "Viral SEO Drafts (10)"
          : action === "seed_phase7_drafts"
            ? "2027 Trending Drafts"
            : action === "seed_phase5_drafts"
              ? "Phase 5 Drafts"
              : "Static Articles";
      setInfoMsg(
        `Processed ${actionLabel}: inserted ${r.inserted}, skipped ${r.skippedExisting} existing.`
      );
      loadData();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSeeding(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch("/api/admin/blog/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: catName,
        slug: catSlug || undefined,
        description: catDesc,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Failed to add category");
      return;
    }
    setCatName("");
    setCatSlug("");
    setCatDesc("");
    setInfoMsg(`Category "${data.category.name}" created.`);
    loadData();
  };

  const handleDeleteCategory = async (id: string) => {
    if (!window.confirm("Delete this category?")) return;
    const res = await fetch(`/api/admin/blog/categories?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Failed to delete category");
      return;
    }
    loadData();
  };

  const handleCreateAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch("/api/admin/blog/authors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: authName,
        slug: authSlug || undefined,
        role_title: authRole,
        bio: authBio,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Failed to add author");
      return;
    }
    setAuthName("");
    setAuthSlug("");
    setAuthRole("");
    setAuthBio("");
    setInfoMsg(`Author "${data.author.name}" added.`);
    loadData();
  };

  const handleDeleteAuthor = async (id: string) => {
    if (!window.confirm("Delete this author?")) return;
    const res = await fetch(`/api/admin/blog/authors?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Failed to delete author");
      return;
    }
    loadData();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Console
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary">
            Editorial Blog CMS
          </h1>
          <p className="text-xs text-text-secondary">
            Manage global AI Tools, Software, Technology, Comparisons &amp; Tutorials articles.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSeedAction("seed_phase8_drafts")}
            disabled={seeding || migrationPending}
            className="gap-1.5 text-xs border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
          >
            {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
            Import Viral SEO Drafts (10)
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSeedAction("seed_phase7_drafts")}
            disabled={seeding || migrationPending}
            className="gap-1.5 text-xs border-accent/40 text-accent hover:bg-accent/10"
          >
            {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
            Import 2027 Drafts (20)
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSeedAction("seed_phase5_drafts")}
            disabled={seeding || migrationPending}
            className="gap-1.5 text-xs"
          >
            {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
            Import Phase 5 Drafts (5)
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSeedAction("seed_legacy")}
            disabled={seeding || migrationPending}
            className="gap-1.5 text-xs"
          >
            {seeding ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
            Sync Static Articles
          </Button>
          <Button variant="outline" size="sm" onClick={loadData} disabled={loading} className="gap-1.5 text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <Link href="/admin/blog/new">
            <Button size="sm" className="gap-1.5 text-xs bg-accent hover:bg-accent-hover text-white font-bold">
              <Plus className="w-3.5 h-3.5" /> New Article
            </Button>
          </Link>
        </div>
      </div>

      {migrationPending && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs space-y-1">
          <p className="font-bold">Database migration required before using the CMS:</p>
          <p>
            Run <code>supabase/migrations/20261202_editorial_blog_cms.sql</code> in your Supabase SQL Editor, then click Refresh.
          </p>
        </div>
      )}

      {errorMsg && !migrationPending && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
          {errorMsg}
        </div>
      )}
      {infoMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {infoMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-2 text-xs font-bold">
        <button
          onClick={() => setTab("posts")}
          className={`px-3.5 py-2 rounded-lg ${tab === "posts" ? "bg-accent text-white" : "text-text-secondary"}`}
        >
          Articles ({posts.length})
        </button>
        <button
          onClick={() => setTab("categories")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg ${
            tab === "categories" ? "bg-accent text-white" : "text-text-secondary"
          }`}
        >
          <FolderKanban className="w-3.5 h-3.5" /> Categories ({categories.length})
        </button>
        <button
          onClick={() => setTab("authors")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg ${
            tab === "authors" ? "bg-accent text-white" : "text-text-secondary"
          }`}
        >
          <Users className="w-3.5 h-3.5" /> Authors ({authors.length})
        </button>
      </div>

      {tab === "posts" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(["all", "published", "scheduled", "draft", "archived"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                    statusFilter === s
                      ? "bg-indigo-600 text-white"
                      : "bg-surface border border-border text-text-secondary"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex gap-2 w-full sm:w-80">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && loadData()}
                  placeholder="Search title or slug..."
                  className="pl-8 text-xs h-9"
                />
              </div>
              <Button size="sm" variant="outline" onClick={loadData} className="text-xs h-9">
                Go
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border bg-surface table-scroll-wrapper">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-border bg-surface-elevated text-text-secondary">
                <tr>
                  <th className="p-3.5 font-bold">Title &amp; Slug</th>
                  <th className="p-3.5 font-bold">Category</th>
                  <th className="p-3.5 font-bold">Author</th>
                  <th className="p-3.5 font-bold">Status</th>
                  <th className="p-3.5 font-bold">Publish Date</th>
                  <th className="p-3.5 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-surface-elevated/40">
                    <td className="p-3.5 max-w-sm">
                      <p className="font-bold text-text-primary truncate">{post.title}</p>
                      <p className="font-mono text-[11px] text-text-muted truncate">/blog/{post.slug}</p>
                    </td>
                    <td className="p-3.5 text-text-secondary">{post.category?.name || "—"}</td>
                    <td className="p-3.5 text-text-secondary">{post.author?.name || "—"}</td>
                    <td className="p-3.5">
                      <Badge variant="outline" className="capitalize text-[10px]">
                        {post.status}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-text-muted">
                      {post.published_at ? new Date(post.published_at).toLocaleDateString() : "—"}
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTogglePublish(post)}
                          className="h-7 px-2 text-[11px]"
                        >
                          {post.status === "published" ? "Unpublish" : "Publish"}
                        </Button>
                        <Link href={`/admin/blog/${post.id}/edit`}>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        {post.status === "published" && (
                          <Link href={`/blog/${post.slug}`} target="_blank">
                            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeletePost(post)}
                          className="h-7 px-2 text-xs text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && posts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-text-muted">
                      No articles found. Create a new article or click &quot;Sync Static Articles&quot;.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateCategory} className="p-5 rounded-2xl bg-surface border border-border space-y-3 h-fit">
            <h2 className="text-sm font-bold text-text-primary">Add Category</h2>
            <Input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Name (e.g., AI Tools)" required className="text-xs" />
            <Input value={catSlug} onChange={(e) => setCatSlug(e.target.value)} placeholder="Slug (optional)" className="text-xs font-mono" />
            <Input value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Short editorial description" className="text-xs" />
            <Button type="submit" size="sm" className="w-full text-xs bg-accent text-white font-bold">
              Create Category
            </Button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {categories.map((cat) => (
              <div key={cat.id} className="p-4 rounded-xl bg-surface border border-border flex items-start sm:items-center justify-between gap-4 min-w-0">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-text-primary">
                    {cat.name} <span className="font-mono text-xs text-text-muted">/{cat.slug}</span>
                  </p>
                  <p className="text-xs text-text-secondary">{cat.description}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDeleteCategory(cat.id)} className="text-rose-400 text-xs">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "authors" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateAuthor} className="p-5 rounded-2xl bg-surface border border-border space-y-3 h-fit">
            <h2 className="text-sm font-bold text-text-primary">Add Genuine Author</h2>
            <Input value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Author Name" required className="text-xs" />
            <Input value={authSlug} onChange={(e) => setAuthSlug(e.target.value)} placeholder="Slug (optional)" className="text-xs font-mono" />
            <Input value={authRole} onChange={(e) => setAuthRole(e.target.value)} placeholder="Role Title" className="text-xs" />
            <Input value={authBio} onChange={(e) => setAuthBio(e.target.value)} placeholder="Short bio" className="text-xs" />
            <Button type="submit" size="sm" className="w-full text-xs bg-accent text-white font-bold">
              Add Author
            </Button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {authors.map((a) => (
              <div key={a.id} className="p-4 rounded-xl bg-surface border border-border flex items-start sm:items-center justify-between gap-4 min-w-0">
                <div className="min-w-0">
                  <p className="font-bold text-sm text-text-primary">
                    {a.name} <span className="text-xs text-indigo-400 font-normal">· {a.role_title}</span>
                  </p>
                  <p className="text-xs text-text-secondary">{a.bio}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDeleteAuthor(a.id)} className="text-rose-400 text-xs">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
