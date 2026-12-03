import type { MetadataRoute } from "next";
import { getCategoryCounts, getPublishedBlogPosts } from "@/lib/blog/queries";
import { ROLE_PAGES_DATA } from "@/lib/seo/role-pages";

export const revalidate = 60;

const BASE_URL = "https://www.vayloai.online";

// Last meaningful update date — bump this when you make significant content changes
const LAST_UPDATED = new Date("2026-12-02");

// ─────────────────────────────────────────────────────────────────
// CRAWL BUDGET STRATEGY (new domain, Sep-Nov 2026)
//
// Google allocates crawl budget based on domain authority.
// As a new site, submitting 60+ pages causes Google to "discover"
// them all but index almost none — this is the exact wall we hit.
//
// Strategy: Submit only our highest-value pages.
// Expand in phases as each wave gets indexed:
//   Phase 1: Core product + top blog + top role pages + technical MCQ
// ─────────────────────────────────────────────────────────────────

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // ── Tier 1: Core product pages — highest commercial intent ──────
  const coreRoutes = [
    { path: "",                            priority: 1.0, changeFreq: "daily" },
    { path: "/free-ats-resume-checker",    priority: 1.0, changeFreq: "daily" },
    { path: "/ai-resume-builder",          priority: 0.95, changeFreq: "daily" },
    { path: "/ai-resume-generator",        priority: 1.0,  changeFreq: "daily" },
    { path: "/resume-optimizer",           priority: 0.95, changeFreq: "daily" },
    { path: "/technical-interview-mcq",    priority: 0.95, changeFreq: "daily" },
    { path: "/interview-preparation",      priority: 0.90, changeFreq: "weekly" },
    { path: "/pricing",                    priority: 0.90, changeFreq: "weekly" },
    { path: "/cover-letter-generator",     priority: 0.85, changeFreq: "weekly" },
    { path: "/how-to-write-a-resume",      priority: 0.95, changeFreq: "weekly" },
    { path: "/fresher-resume-guide",       priority: 0.95, changeFreq: "weekly" },
    { path: "/ats-resume-guide",           priority: 0.95, changeFreq: "weekly" },
    { path: "/resume-tips",                priority: 0.90, changeFreq: "weekly" },
    { path: "/job-search-tips",            priority: 0.90, changeFreq: "weekly" },
    { path: "/jobs",                       priority: 0.90, changeFreq: "daily" },
    { path: "/interview-questions-and-answers", priority: 0.95, changeFreq: "weekly" },
    { path: "/blog",                       priority: 0.85, changeFreq: "daily" },
    { path: "/about",                      priority: 0.60, changeFreq: "monthly" },
    { path: "/contact",                    priority: 0.60, changeFreq: "monthly" },
    { path: "/editorial-policy",           priority: 0.55, changeFreq: "monthly" },
    { path: "/privacy",                    priority: 0.50, changeFreq: "monthly" },
    { path: "/terms",                      priority: 0.50, changeFreq: "monthly" },
  ];

  // ── Tier 2: Top blog posts — highest search intent / word count ──
  // PHASE 1: High authority, high intent.
  const PHASE1_BLOG_SLUGS = [
    "top-15-fullstack-interview-questions-2026",      // high intent: technical interview practice
    "what-is-an-ats-resume",                          // informational → funnels to product
    "why-ats-rejects-resumes",                        // high intent: problem-aware users
    "how-to-check-ats-score",                         // direct product match query
    "ats-resume-format",                              // high-volume keyword
    "case-study-fresher-to-sde-ats-transformation",   // social proof / conversion
    "generative-engine-optimization-geo-guide",        // GEO — zero-competition keyword
    "resume-quantification-guide-india",               // high commercial intent
    "linkedin-profile-optimization-india-2026",        // high search volume India
    "how-to-become-ai-engineer-india-2026",            // AI career track
    "top-ai-tools-and-certifications-to-boost-resume-2026", // AI skills & affiliate intent
    "high-paying-ai-and-remote-tech-jobs-india-2026",  // jobs & remote USD intent
    "fresher-off-campus-tech-jobs-guide-india-2026",   // fresher jobs intent
  ];

  // ── Build published blog URLs & non-empty category archives ──────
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
      priority: 0.85,
    }));

  const blogMapped = publishedPosts
    .filter((post) => post.source === "cms" || PHASE1_BLOG_SLUGS.includes(post.slug))
    .map((post) => {
      const parsedDate = post.dateModified ? new Date(post.dateModified) : LAST_UPDATED;
      return {
        url: `${BASE_URL}/blog/${post.slug}`,
        lastModified: Number.isNaN(parsedDate.getTime()) ? LAST_UPDATED : parsedDate,
        changeFrequency: "weekly" as const,
        priority: 0.85,
      };
    });

  // ── Tier 3: Role & Degree Pages — all 21 high-volume search magnets ─
  const roleMapped = Object.keys(ROLE_PAGES_DATA).map((slug) => ({
    url: `${BASE_URL}/resume/${slug}`,
    lastModified: LAST_UPDATED,
    changeFrequency: "weekly" as const,
    priority: 0.85,
  }));

  // ── Core routes mapped ───────────────────────────────────────────
  const coreMapped = coreRoutes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified: LAST_UPDATED,
    changeFrequency: r.changeFreq as "daily" | "weekly" | "monthly",
    priority: r.priority,
  }));

  // Phase 1 total: 8 core + up to 5 blog + up to 5 role = ~18 pages
  return [...coreMapped, ...categoryMapped, ...blogMapped, ...roleMapped];
}

