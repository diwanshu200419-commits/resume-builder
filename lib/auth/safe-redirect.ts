/**
 * Validates and decodes an internal post-auth redirect target, preventing open
 * redirects and surviving single or legacy double-encoded query parameters.
 */
export function getSafeRedirectPath(rawNext: string | null | undefined, fallback = "/dashboard"): string {
  if (!rawNext) return fallback;
  let current = rawNext.trim();

  for (let i = 0; i < 2; i++) {
    if (current.startsWith("/")) break;
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next.trim();
    } catch {
      return fallback;
    }
  }

  if (
    !current.startsWith("/") ||
    current.startsWith("//") ||
    current.startsWith("/\\") ||
    current.toLowerCase().startsWith("/http")
  ) {
    return fallback;
  }

  return current;
}
