import type { Phase5DraftArticle } from "@/lib/blog/phase5-drafts";
import { PHASE7_2027_ARTICLES } from "./phase7-2027-data.mjs";
import { calculateReadingTime, sanitizeArticleHtml } from "@/lib/blog/sanitize";

export const PHASE7_2027_DRAFT_ARTICLES: Phase5DraftArticle[] = PHASE7_2027_ARTICLES.map((draft) => {
  const cleanHtml = sanitizeArticleHtml(draft.contentHtml);
  return {
    ...draft,
    contentHtml: cleanHtml,
    readingTimeMinutes: calculateReadingTime(cleanHtml),
  };
});
