export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

function stripTags(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function toAnchorId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Extracts H2 and H3 headings from sanitized article HTML and injects deterministic anchor IDs
 * so the sticky Table of Contents scrolls cleanly without mutating unsafe markup.
 */
export function extractHeadingsAndInjectIds(sanitizedHtml: string): {
  htmlWithIds: string;
  headings: TocHeading[];
} {
  const headings: TocHeading[] = [];
  const usedIds = new Map<string, number>();

  const htmlWithIds = (sanitizedHtml || "").replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_full, levelStr, attrs, innerHtml) => {
      const level = Number(levelStr) as 2 | 3;
      const plainText = stripTags(innerHtml);
      if (!plainText) {
        return `<h${level}${attrs}>${innerHtml}</h${level}>`;
      }

      const existingIdMatch = attrs.match(/\sid=["']([^"']+)["']/i);
      let baseId = existingIdMatch ? existingIdMatch[1] : toAnchorId(plainText) || "section";

      const seenCount = usedIds.get(baseId) || 0;
      usedIds.set(baseId, seenCount + 1);
      const uniqueId = seenCount === 0 ? baseId : `${baseId}-${seenCount + 1}`;

      headings.push({ id: uniqueId, text: plainText, level });

      const cleanedAttrs = attrs.replace(/\sid=["'][^"']+["']/i, "");
      return `<h${level} id="${uniqueId}"${cleanedAttrs}>${innerHtml}</h${level}>`;
    }
  );

  return { htmlWithIds, headings };
}
