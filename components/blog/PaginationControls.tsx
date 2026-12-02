import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  basePath: string;
  currentPage: number;
  totalPages: number;
  query?: string;
}

export function PaginationControls({
  basePath,
  currentPage,
  totalPages,
  query,
}: PaginationControlsProps) {
  if (totalPages <= 1) return null;

  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Article Pagination"
      className="flex flex-wrap items-center justify-center gap-2 pt-8 border-t border-neutral-200"
    >
      {currentPage > 1 ? (
        <Link
          href={buildHref(currentPage - 1)}
          rel="prev"
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-neutral-300 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Previous
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-400 cursor-not-allowed">
          <ChevronLeft className="w-3.5 h-3.5" /> Previous
        </span>
      )}

      <div className="flex items-center gap-1.5">
        {pages.map((p) => (
          <Link
            key={p}
            href={buildHref(p)}
            aria-current={p === currentPage ? "page" : undefined}
            className={`w-9 h-9 inline-flex items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
              p === currentPage
                ? "bg-neutral-950 text-white"
                : "border border-neutral-200 text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            {p}
          </Link>
        ))}
      </div>

      {currentPage < totalPages ? (
        <Link
          href={buildHref(currentPage + 1)}
          rel="next"
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-neutral-300 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 transition-colors"
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-400 cursor-not-allowed">
          Next <ChevronRight className="w-3.5 h-3.5" />
        </span>
      )}
    </nav>
  );
}
