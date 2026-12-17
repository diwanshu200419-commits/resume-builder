// Shared in-process fallback cache for analyses when Supabase rows are pending or unavailable.
const analysisCache = new Map<string, any>();

export function setCachedAnalysis(id: string, record: any): void {
  analysisCache.set(id, record);
}

export function getCachedAnalysis(id: string, userId: string): any | null {
  const entry = analysisCache.get(id);
  if (!entry || entry.user_id !== userId) return null;
  return entry;
}

export function updateCachedAnalysisText(
  id: string,
  userId: string,
  optimizedResumeText: string
): void {
  const entry = analysisCache.get(id);
  if (entry && entry.user_id === userId) {
    entry.optimized_resume_text = optimizedResumeText;
    analysisCache.set(id, entry);
  }
}
