import { z } from "zod";
import { slugify } from "@/lib/blog/sanitize";

export const BLOG_STATUSES = ["draft", "scheduled", "published", "archived"] as const;

export const FaqItemSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(2000),
});

export const InternalLinkSchema = z.object({
  label: z.string().trim().min(2).max(160),
  href: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((val) => val.startsWith("/") || val.startsWith("https://"), {
      message: "Internal link href must start with '/' or 'https://'",
    }),
});

const PostFieldsSchema = z.object({
  title: z.string().trim().min(5).max(200),
  slug: z.string().trim().min(2).max(180).optional(),
  excerpt: z.string().trim().max(500).optional(),
  content_html: z.string().trim().min(20),
  category_id: z.string().uuid(),
  author_id: z.string().uuid(),
  featured_image_url: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith("https://") || u.startsWith("http://"), "Image URL must be http(s)")
    .nullable()
    .optional(),
  featured_image_alt: z.string().trim().max(250).nullable().optional(),
  status: z.enum(BLOG_STATUSES).optional(),
  published_at: z.string().datetime({ offset: true }).nullable().optional(),
  seo_title: z.string().trim().max(120).nullable().optional(),
  meta_description: z.string().trim().max(220).nullable().optional(),
  canonical_url: z
    .string()
    .trim()
    .url()
    .refine((u) => u.startsWith("https://"), "Canonical URL must use https://")
    .nullable()
    .optional(),
  keywords: z.array(z.string().trim().min(1).max(80)).max(35).optional(),
  faqs: z.array(FaqItemSchema).max(20).optional(),
  internal_links: z.array(InternalLinkSchema).max(30).optional(),
  is_featured: z.boolean().optional(),
});

const BasePostObjectSchema = PostFieldsSchema.extend({
  excerpt: PostFieldsSchema.shape.excerpt.default(""),
  status: PostFieldsSchema.shape.status.default("draft"),
  keywords: PostFieldsSchema.shape.keywords.default([]),
  faqs: PostFieldsSchema.shape.faqs.default([]),
  internal_links: PostFieldsSchema.shape.internal_links.default([]),
  is_featured: PostFieldsSchema.shape.is_featured.default(false),
});

export const CreateBlogPostSchema = BasePostObjectSchema.superRefine((data, ctx) => {
  if (data.status === "scheduled" && !data.published_at) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["published_at"],
      message: "Scheduled articles require a publication date/time.",
    });
  }
  if (data.featured_image_url && (!data.featured_image_alt || !data.featured_image_alt.trim())) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["featured_image_alt"],
      message: "Descriptive alt text is required whenever a featured image is set.",
    });
  }
});

export const UpdateBlogPostSchema = PostFieldsSchema.partial().superRefine((data, ctx) => {
  if (data.status === "scheduled" && !data.published_at) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["published_at"],
      message: "Scheduled articles require a publication date/time.",
    });
  }
  if (data.featured_image_url && data.featured_image_alt !== undefined && !data.featured_image_alt?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["featured_image_alt"],
      message: "Descriptive alt text is required whenever a featured image is set.",
    });
  }
});

export const CategorySchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(80).optional(),
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(400).default(""),
  seo_title: z.string().trim().max(120).nullable().optional(),
  seo_description: z.string().trim().max(220).nullable().optional(),
  sort_order: z.number().int().min(0).max(999).default(0),
});

export const AuthorSchema = z.object({
  id: z.string().uuid().optional(),
  profile_id: z.string().uuid().nullable().optional(),
  slug: z.string().trim().min(2).max(80).optional(),
  name: z.string().trim().min(2).max(100),
  role_title: z.string().trim().max(120).default(""),
  bio: z.string().trim().max(500).default(""),
  avatar_url: z.string().trim().url().nullable().optional(),
  social_links: z.record(z.string(), z.string()).default({}),
});

export function resolveSafeSlug(requestedSlug: string | undefined, fallbackTitle: string): string {
  const candidate = slugify(requestedSlug || fallbackTitle);
  return candidate || `post-${Date.now()}`;
}

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Verifies image file signature (magic bytes) so renamed scripts/HTML cannot bypass MIME checks.
 */
export function verifyImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }

  return false;
}
