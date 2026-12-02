import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "blockquote",
  "pre",
  "code",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "figure",
  "figcaption",
  "span",
];

/**
 * Strictly sanitizes editorial article HTML on the server before storing or rendering.
 * Strips <script>, <iframe>, <object>, <embed>, <form>, <style>, event handlers (on*),
 * and unsafe URI protocols (javascript:, vbscript:, data:).
 */
export function sanitizeArticleHtml(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== "string") return "";

  return sanitizeHtml(rawHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "name", "target", "rel"],
      img: ["src", "alt", "width", "height", "loading"],
      code: ["class"],
      pre: ["class"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https"],
    allowedSchemesByTag: {
      a: ["http", "https", "mailto"],
      img: ["https", "http"],
    },
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    transformTags: {
      a: (tagName, attribs) => {
        const href = (attribs.href || "").trim();
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        const nextAttribs: Record<string, string> = { ...attribs, href };
        if (isExternal) {
          nextAttribs.target = "_blank";
          nextAttribs.rel = "noopener noreferrer";
        } else {
          delete nextAttribs.target;
        }
        return { tagName, attribs: nextAttribs };
      },
      img: (tagName, attribs) => {
        const nextAttribs: Record<string, string> = {
          ...attribs,
          loading: attribs.loading || "lazy",
        };
        if (!nextAttribs.alt) {
          nextAttribs.alt = "Article illustration";
        }
        return { tagName, attribs: nextAttribs };
      },
    },
  }).trim();
}

/**
 * Strips HTML tags and calculates reading time in minutes (~200 words/min).
 */
export function calculateReadingTime(html: string): number {
  const plainText = (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!plainText) return 1;
  const wordCount = plainText.split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}

export function countArticleWords(html: string): number {
  const plainText = (html || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plainText) return 0;
  return plainText.split(" ").filter(Boolean).length;
}

/**
 * Normalizes a string into a strict URL-safe lowercase slug matching the SQL CHECK constraint.
 */
export function slugify(input: string): string {
  return (input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
