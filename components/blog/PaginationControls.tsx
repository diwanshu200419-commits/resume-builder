import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  extraQuery?: Record<string, string | undefined>;
}

function buildPageHref(
  basePath: string,
  page: number,
  extraQuery?: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();
  if (extraQuery) {
    for (const [k, v] of Object.entries(extraQuery)) {
      if (v) params.set(k, v);
    }
  }
  if (page > 1) {
    params.set("page", String(page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function PaginationControls({
  currentPage,
  totalPages,
  basePath,
  extraQuery,
}: PaginationControlsProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-1.5 pt-8"
    >
      {currentPage > 1 ? (
        <Link
          href={buildPageHref(basePath, currentPage - 1, extraQuery)}
          className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg border border-border bg-surface text-xs font-medium text-text-secondary hover:border-accent/50 hover:text-text-primary transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Prev
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg border border-border/60 bg-surface/40 text-xs font-medium text-text-muted opacity-60 cursor-not-allowed">
          <ChevronLeft className="w-3.5 h-3.5" /> Prev
        </span>
      )}

      {pages.map((page) => (
        <Link
          key={page}
          href={buildPageHref(basePath, page, extraQuery)}
          aria-current={page === currentPage ? "page" : undefined}
          className={`inline-flex items-center justify-center w-9 h-9 rounded-lg text-xs font-semibold transition-colors border ${
            page === currentPage
              ? "border-accent bg-accent text-white shadow-sm shadow-accent/25"
              : "border-border bg-surface text-text-secondary hover:border-accent/50 hover:text-text-primary"
          }`}
        >
          {page}
        </Link>
      ))}

      {currentPage < totalPages ? (
        <Link
          href={buildPageHref(basePath, currentPage + 1, extraQuery)}
          className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg border border-border bg-surface text-xs font-medium text-text-secondary hover:border-accent/50 hover:text-text-primary transition-colors"
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg border border-border/60 bg-surface/40 text-xs font-medium text-text-muted opacity-60 cursor-not-allowed">
          Next <ChevronRight className="w-3.5 h-3.5" />
        </span>
      )}
    </nav>
  );
}
