import type { Phase5DraftArticle } from "@/lib/blog/phase5-drafts";
import { PHASE8_VIRAL_ARTICLES } from "./phase8-viral-data.mjs";
import { calculateReadingTime, sanitizeArticleHtml } from "@/lib/blog/sanitize";

export const PHASE8_VIRAL_DRAFT_ARTICLES: Phase5DraftArticle[] = PHASE8_VIRAL_ARTICLES.map((draft) => {
  const cleanHtml = sanitizeArticleHtml(draft.contentHtml);
  return {
    ...draft,
    contentHtml: cleanHtml,
    readingTimeMinutes: calculateReadingTime(cleanHtml),
  };
});
