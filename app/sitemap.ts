import type { MetadataRoute } from "next";
import { getCategoryCounts, getPublishedBlogPosts } from "@/lib/blog/queries";
import { ROLE_PAGES_DATA } from "@/lib/seo/role-pages";
import { MCQ_FIELD_PAGES } from "@/lib/interview/mcq-fields";

export const revalidate = 60;

const BASE_URL = "https://www.vayloai.online";
const LAST_UPDATED = new Date("2026-12-05");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Core SaaS products, conversion hubs & high-authority commercial guides
  const coreRoutes = [
    { path: "", priority: 1.0, changeFreq: "daily" },
    { path: "/free-ats-resume-checker", priority: 1.0, changeFreq: "daily" },
    { path: "/ats-resume-checker", priority: 0.95, changeFreq: "daily" },
    { path: "/ats-score-checker", priority: 0.95, changeFreq: "daily" },
    { path: "/ai-resume-checker", priority: 0.95, changeFreq: "daily" },
    { path: "/ai-resume-builder", priority: 0.95, changeFreq: "daily" },
    { path: "/ai-resume-generator", priority: 1.0, changeFreq: "daily" },
    { path: "/resume-optimizer", priority: 0.95, changeFreq: "daily" },
    { path: "/technical-interview-mcq", priority: 0.95, changeFreq: "daily" },
    { path: "/interview-preparation", priority: 0.9, changeFreq: "weekly" },
    { path: "/interview-questions-and-answers", priority: 0.95, changeFreq: "weekly" },
    { path: "/cover-letter-generator", priority: 0.85, changeFreq: "weekly" },
    { path: "/jobs", priority: 0.9, changeFreq: "daily" },
    { path: "/pricing", priority: 0.9, changeFreq: "weekly" },
    { path: "/resume", priority: 0.9, changeFreq: "weekly" },
    { path: "/blog", priority: 0.95, changeFreq: "daily" },
    { path: "/how-to-write-a-resume", priority: 0.95, changeFreq: "weekly" },
    { path: "/fresher-resume-guide", priority: 0.95, changeFreq: "weekly" },
    { path: "/ats-resume-guide", priority: 0.95, changeFreq: "weekly" },
    { path: "/resume-tips", priority: 0.9, changeFreq: "weekly" },
    { path: "/job-search-tips", priority: 0.9, changeFreq: "weekly" },
    { path: "/about", priority: 0.65, changeFreq: "monthly" },
    { path: "/contact", priority: 0.6, changeFreq: "monthly" },
    { path: "/editorial-policy", priority: 0.65, changeFreq: "monthly" },
    { path: "/privacy", priority: 0.5, changeFreq: "monthly" },
    { path: "/terms", priority: 0.5, changeFreq: "monthly" },
  ];

  // Fetch all published CMS & archive articles and category hubs
  const [publishedPosts, categoryCounts] = await Promise.all([
    getPublishedBlogPosts(),
    getCategoryCounts(),
  ]);

  const categoryMapped = categoryCounts
    .filter((cat) => cat.count > 0)
    .map((cat) => ({
      url: `${BASE_URL}/blog/${cat.slug}`,
      lastModified: LAST_UPDATED,
      changeFrequency: "daily" as const,
      priority: 0.9,
    }));

  const seenBlogSlugs = new Set<string>();
  const blogMapped = publishedPosts
    .filter((post) => {
      if (seenBlogSlugs.has(post.slug)) return false;
      seenBlogSlugs.add(post.slug);
      return true;
    })
    .map((post) => {
      const parsedDate = post.dateModified ? new Date(post.dateModified) : LAST_UPDATED;
      return {
        url: `${BASE_URL}/blog/${post.slug}`,
        lastModified: Number.isNaN(parsedDate.getTime()) ? LAST_UPDATED : parsedDate,
        changeFrequency: "weekly" as const,
        priority: post.source === "cms" || post.isFeatured ? 0.9 : 0.85,
      };
    });

  // Role, degree, and global region ATS guides
  const roleMapped = Object.keys(ROLE_PAGES_DATA).map((slug) => ({
    url: `${BASE_URL}/resume/${slug}`,
    lastModified: LAST_UPDATED,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  // Field-specific Adaptive MCQ Practice Landing Pages
  const mcqFieldMapped = MCQ_FIELD_PAGES.map((field) => ({
    url: `${BASE_URL}/mcq/${field.slug}`,
    lastModified: LAST_UPDATED,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const coreMapped = coreRoutes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified: LAST_UPDATED,
    changeFrequency: r.changeFreq as "daily" | "weekly" | "monthly",
    priority: r.priority,
  }));

  return [...coreMapped, ...mcqFieldMapped, ...categoryMapped, ...blogMapped, ...roleMapped];
}
