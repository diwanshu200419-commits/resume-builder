"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Link2,
  Loader2,
  Plus,
  Save,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { RichArticleEditor } from "@/components/admin/blog/RichArticleEditor";
import { slugify } from "@/lib/blog/sanitize";
import type {
  BlogAuthorRecord,
  BlogCategoryRecord,
  BlogFaqItem,
  BlogInternalLink,
  BlogPostRecord,
  BlogPostStatus,
} from "@/lib/blog/types";

interface ArticleEditorFormProps {
  mode: "create" | "edit";
  initialPost?: BlogPostRecord;
  categories: BlogCategoryRecord[];
  authors: BlogAuthorRecord[];
}

function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ArticleEditorForm({
  mode,
  initialPost,
  categories,
  authors,
}: ArticleEditorFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialPost?.title || "");
  const [slug, setSlug] = useState(initialPost?.slug || "");
  const [slugLocked, setSlugLocked] = useState(Boolean(initialPost?.slug));
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || "");
  const [contentHtml, setContentHtml] = useState(initialPost?.content_html || "");
  const [categoryId, setCategoryId] = useState(initialPost?.category_id || categories[0]?.id || "");
  const [authorId, setAuthorId] = useState(initialPost?.author_id || authors[0]?.id || "");
  const [status, setStatus] = useState<BlogPostStatus>(initialPost?.status || "draft");
  const [publishedAtLocal, setPublishedAtLocal] = useState(toDatetimeLocal(initialPost?.published_at));
  const [isFeatured, setIsFeatured] = useState(Boolean(initialPost?.is_featured));

  const [featuredImageUrl, setFeaturedImageUrl] = useState(initialPost?.featured_image_url || "");
  const [featuredImageAlt, setFeaturedImageAlt] = useState(initialPost?.featured_image_alt || "");
  const [uploadingImage, setUploadingImage] = useState(false);

  const [seoTitle, setSeoTitle] = useState(initialPost?.seo_title || "");
  const [metaDescription, setMetaDescription] = useState(initialPost?.meta_description || "");
  const [canonicalUrl, setCanonicalUrl] = useState(initialPost?.canonical_url || "");
  const [keywordsText, setKeywordsText] = useState((initialPost?.keywords || []).join(", "));

  const [faqs, setFaqs] = useState<BlogFaqItem[]>(initialPost?.faqs || []);
  const [internalLinks, setInternalLinks] = useState<BlogInternalLink[]>(initialPost?.internal_links || []);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugLocked && mode === "create") {
      const nextSlug = slugify(val);
      setSlug(nextSlug);
      if (!canonicalUrl || canonicalUrl.startsWith("https://www.vayloai.online/blog/")) {
        setCanonicalUrl(nextSlug ? `https://www.vayloai.online/blog/${nextSlug}` : "");
      }
    }
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!featuredImageAlt.trim() || featuredImageAlt.trim().length < 3) {
      setErrorMsg("Enter descriptive alt text (at least 3 characters) before uploading an image.");
      return;
    }

    setUploadingImage(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("alt", featuredImageAlt.trim());

      const res = await fetch("/api/admin/blog/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Image upload failed");
      }
      setFeaturedImageUrl(data.url);
      setSuccessMsg("Featured image uploaded to Supabase Storage.");
    } catch (err: any) {
      setErrorMsg(err.message || "Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };

  const submitArticle = async (overrideStatus?: BlogPostStatus) => {
    setSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const targetStatus = overrideStatus || status;
    const cleanSlug = slugify(slug || title);
    const rawParts = keywordsText.includes(",") || keywordsText.includes("\n")
      ? keywordsText.split(/[,\n]+/)
      : keywordsText.includes("#")
      ? keywordsText.split(/\s+/)
      : keywordsText.split(",");
    const parsedKeywords = Array.from(
      new Set(
        rawParts
          .map((k) => k.replace(/^#+/, "").trim())
          .filter((k) => k.length >= 1 && k.length <= 80)
      )
    ).slice(0, 35);

    const validFaqs = faqs.filter((f) => f.question.trim().length >= 5 && f.answer.trim().length >= 5);
    const validLinks = internalLinks.filter((l) => l.label.trim().length >= 2 && l.href.trim().length >= 1);

    const publishedIso = publishedAtLocal ? new Date(publishedAtLocal).toISOString() : null;

    if (targetStatus === "scheduled" && !publishedIso) {
      setSaving(false);
      setErrorMsg("Please choose a future publication date & time for scheduled articles.");
      return;
    }

    const payload = {
      title: title.trim(),
      slug: cleanSlug,
      excerpt: excerpt.trim(),
      content_html: contentHtml,
      category_id: categoryId,
      author_id: authorId,
      featured_image_url: featuredImageUrl.trim() || null,
      featured_image_alt: featuredImageUrl.trim() ? featuredImageAlt.trim() : null,
      status: targetStatus,
      published_at:
        targetStatus === "published" && !publishedIso ? new Date().toISOString() : publishedIso,
      seo_title: seoTitle.trim() || title.trim(),
      meta_description: metaDescription.trim() || excerpt.trim().slice(0, 160) || null,
      canonical_url: canonicalUrl.trim() || `https://www.vayloai.online/blog/${cleanSlug}`,
      keywords: parsedKeywords,
      faqs: validFaqs,
      internal_links: validLinks,
      is_featured: isFeatured,
    };

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/blog/posts"
          : `/api/admin/blog/posts/${initialPost!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const detailStr = Array.isArray(data.details) ? ` (${data.details.join("; ")})` : "";
        throw new Error((data.error || "Failed to save article") + detailStr);
      }

      setStatus(data.post.status);
      if (data.post.published_at) {
        setPublishedAtLocal(toDatetimeLocal(data.post.published_at));
      }
      setSuccessMsg(`Article saved as "${data.post.status}".`);

      if (mode === "create" && data.post?.id) {
        router.push(`/admin/blog/${data.post.id}/edit`);
        router.refresh();
      } else {
        router.refresh();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving article");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initialPost?.id) return;
    const confirmed = window.confirm(
      `Permanently delete "${initialPost.title}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/admin/blog/posts/${initialPost.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete article");
      router.push("/admin/blog");
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Delete failed");
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/blog">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs">
              <ArrowLeft className="w-4 h-4" /> All Articles
            </Button>
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-text-primary">
              {mode === "create" ? "Create Editorial Article" : "Edit Editorial Article"}
            </h1>
            <p className="text-xs text-text-muted">
              Server-sanitized HTML · Automatic reading time · Workflow: Draft → Scheduled → Published → Archived
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="uppercase text-[11px] font-bold">
            Status: {status}
          </Badge>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => submitArticle("draft")}
            className="gap-1.5 text-xs"
          >
            <Save className="w-3.5 h-3.5" /> Save Draft
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saving}
            onClick={() => submitArticle("scheduled")}
            className="gap-1.5 text-xs border-amber-500/40 text-amber-400 hover:bg-amber-500/10"
          >
            <CalendarClock className="w-3.5 h-3.5" /> Schedule
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={saving}
            onClick={() => submitArticle("published")}
            className="gap-1.5 text-xs bg-accent hover:bg-accent-hover text-white font-bold"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Publish Now
          </Button>
          {mode === "edit" && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={deleting}
              onClick={handleDelete}
              className="gap-1.5 text-xs text-rose-500 hover:bg-rose-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </Button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-5">
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-primary">Article Title *</label>
              <Input
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g., Cursor vs GitHub Copilot: Engineering Productivity Benchmark (2026)"
                className="text-sm font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-text-primary">URL Slug *</label>
                <button
                  type="button"
                  onClick={() => {
                    setSlugLocked(true);
                    setSlug(slugify(slug || title));
                  }}
                  className="text-[11px] text-accent hover:underline"
                >
                  Normalize slug
                </button>
              </div>
              <Input
                value={slug}
                onChange={(e) => {
                  setSlugLocked(true);
                  setSlug(e.target.value);
                }}
                placeholder="cursor-vs-github-copilot-2026"
                className="font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-text-primary">Editorial Excerpt</label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={2}
                placeholder="Concise 1–2 sentence summary for article cards and feeds..."
                className="w-full rounded-xl border border-border bg-background p-3 text-xs text-text-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Rich Editor */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-text-primary">Article Body *</label>
            <RichArticleEditor value={contentHtml} onChange={setContentHtml} />
          </div>

          {/* Internal Links */}
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-text-primary flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-accent" /> Internal Links
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setInternalLinks([...internalLinks, { label: "", href: "/" }])}
                className="text-xs gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Link
              </Button>
            </div>
            {internalLinks.map((link, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                <Input
                  value={link.label}
                  onChange={(e) => {
                    const next = [...internalLinks];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setInternalLinks(next);
                  }}
                  placeholder="Anchor label"
                  className="sm:col-span-2 text-xs"
                />
                <Input
                  value={link.href}
                  onChange={(e) => {
                    const next = [...internalLinks];
                    next[idx] = { ...next[idx], href: e.target.value };
                    setInternalLinks(next);
                  }}
                  placeholder="/blog/slug or /free-ats-resume-checker"
                  className="sm:col-span-2 text-xs font-mono"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setInternalLinks(internalLinks.filter((_, i) => i !== idx))}
                  className="text-rose-400 text-xs"
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>

          {/* FAQs */}
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-text-primary flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-accent" /> Article FAQs (FAQPage JSON-LD)
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFaqs([...faqs, { question: "", answer: "" }])}
                className="text-xs gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </Button>
            </div>
            {faqs.map((faq, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-background border border-border space-y-2">
                <Input
                  value={faq.question}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...next[idx], question: e.target.value };
                    setFaqs(next);
                  }}
                  placeholder="FAQ Question"
                  className="text-xs font-semibold"
                />
                <textarea
                  value={faq.answer}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...next[idx], answer: e.target.value };
                    setFaqs(next);
                  }}
                  rows={2}
                  placeholder="Clear, accurate answer..."
                  className="w-full rounded-lg border border-border bg-surface p-2 text-xs text-text-primary"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setFaqs(faqs.filter((_, i) => i !== idx))}
                  className="text-rose-400 text-xs"
                >
                  Remove FAQ
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-5">
          {/* Publishing & Taxonomy */}
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-4">
            <h2 className="text-sm font-bold text-text-primary">Publishing &amp; Taxonomy</h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full h-10 rounded-xl border border-border bg-background px-3 text-xs text-text-primary"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (/{c.slug})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary">Author *</label>
              <select
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="w-full h-10 rounded-xl border border-border bg-background px-3 text-xs text-text-primary"
              >
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.role_title || a.slug})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary">Workflow Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BlogPostStatus)}
                className="w-full h-10 rounded-xl border border-border bg-background px-3 text-xs text-text-primary"
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary">
                Publish / Schedule Date-Time
              </label>
              <input
                type="datetime-local"
                value={publishedAtLocal}
                onChange={(e) => setPublishedAtLocal(e.target.value)}
                className="w-full h-10 rounded-xl border border-border bg-background px-3 text-xs text-text-primary"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-text-primary pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 rounded border-border"
              />
              Feature on Blog Hub
            </label>
          </div>

          {/* Featured Image */}
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-3">
            <h2 className="text-sm font-bold text-text-primary">Featured Image (blog-media)</h2>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary">
                Image Alt Text * (required for upload)
              </label>
              <Input
                value={featuredImageAlt}
                onChange={(e) => setFeaturedImageAlt(e.target.value)}
                placeholder="Descriptive alt text for accessibility & SEO"
                className="text-xs"
              />
            </div>

            <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl border border-dashed border-border hover:border-accent bg-background text-xs font-semibold cursor-pointer">
              {uploadingImage ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 text-accent" /> Upload JPEG / PNG / WebP / AVIF
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                disabled={uploadingImage}
                onChange={(e) => handleImageUpload(e.target.files?.[0])}
              />
            </label>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-secondary">Image URL</label>
              <Input
                value={featuredImageUrl}
                onChange={(e) => setFeaturedImageUrl(e.target.value)}
                placeholder="https://...supabase.co/storage/v1/object/public/blog-media/..."
                className="text-xs font-mono"
              />
            </div>
          </div>

          {/* SEO Settings */}
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-3">
            <h2 className="text-sm font-bold text-text-primary">SEO &amp; Metadata</h2>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-text-secondary">SEO Title</span>
                <span className="text-text-muted">{seoTitle.length}/60</span>
              </div>
              <Input
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Defaults to article title"
                className="text-xs"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-text-secondary">Meta Description</span>
                <span className="text-text-muted">{metaDescription.length}/160</span>
              </div>
              <textarea
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                rows={3}
                placeholder="Clear 140–160 char summary for global search snippets..."
                className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-text-primary"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-text-secondary">Canonical URL</label>
              <Input
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                placeholder="https://www.vayloai.online/blog/..."
                className="text-xs font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-text-secondary">
                  Keywords &amp; Hashtags (comma or #hashtag separated)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const globalBoost = [
                      "AI career tools",
                      "ATS resume checker",
                      "global tech jobs",
                      "remote career growth",
                      "resume optimization",
                      "interview preparation",
                    ];
                    const existing = keywordsText
                      .split(/[,\n]+/)
                      .map((k) => k.replace(/^#+/, "").trim())
                      .filter(Boolean);
                    const merged = Array.from(new Set([...existing, ...globalBoost])).slice(0, 35);
                    setKeywordsText(merged.join(", "));
                  }}
                  className="text-[11px] font-semibold text-accent hover:underline"
                >
                  + Add Global SEO Keywords
                </button>
              </div>
              <Input
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="ai tools, #ATSResume, #CareerGrowth, #RemoteJobs, developer productivity"
                className="text-xs"
              />
              {keywordsText.trim() && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {(keywordsText.includes(",") || keywordsText.includes("\n")
                    ? keywordsText.split(/[,\n]+/)
                    : keywordsText.includes("#")
                    ? keywordsText.split(/\s+/)
                    : keywordsText.split(",")
                  )
                    .map((k) => k.replace(/^#+/, "").trim())
                    .filter(Boolean)
                    .slice(0, 12)
                    .map((k) => (
                      <Badge key={k} variant="outline" className="text-[10px] border-accent/30 text-accent">
                        #{k.replace(/\s+/g, "")}
                      </Badge>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
