export type BlogPostStatus = "draft" | "scheduled" | "published" | "archived";

export type CanonicalCategorySlug =
  | "ai-tools"
  | "software"
  | "technology"
  | "comparisons"
  | "tutorials";

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogInternalLink {
  label: string;
  href: string;
}

export interface BlogCategoryRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
  seo_title: string | null;
  seo_description: string | null;
  sort_order: number;
  created_at: string;
}

export interface BlogAuthorRecord {
  id: string;
  profile_id: string | null;
  slug: string;
  name: string;
  role_title: string;
  bio: string;
  avatar_url: string | null;
  social_links: Record<string, string>;
  created_at: string;
}

export interface BlogPostRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_html: string;
  category_id: string;
  author_id: string;
  featured_image_url: string | null;
  featured_image_alt: string | null;
  status: BlogPostStatus;
  published_at: string | null;
  seo_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  keywords: string[];
  faqs: BlogFaqItem[];
  internal_links: BlogInternalLink[];
  reading_time_minutes: number;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
  category?: BlogCategoryRecord | null;
  author?: BlogAuthorRecord | null;
}

/**
 * Public-facing post view shape compatible with existing BlogIndexClient & BlogPostPage.
 */
export interface PublicBlogPostView {
  slug: string;
  title: string;
  description: string;
  tag: string;
  categorySlug: string;
  categoryName: string;
  author: string;
  authorRole?: string;
  authorBio?: string;
  date: string;
  dateModified: string;
  readTime: string;
  readingTimeMinutes: number;
  keywords: string[];
  image?: string;
  imageAlt?: string;
  seoTitle?: string;
  canonicalUrl?: string;
  faqs: BlogFaqItem[];
  internalLinks: BlogInternalLink[];
  content: string;
  isFeatured?: boolean;
  source?: "cms" | "static";
}
