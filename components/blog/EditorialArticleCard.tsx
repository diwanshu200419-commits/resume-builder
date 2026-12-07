import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { resolveArticleImage } from "@/lib/blog/queries";
import type { PublicBlogPostView } from "@/lib/blog/types";

interface EditorialArticleCardProps {
  post: PublicBlogPostView;
  priorityImage?: boolean;
}

export function EditorialArticleCard({
  post,
  priorityImage = false,
}: EditorialArticleCardProps) {
  const cover = resolveArticleImage(post);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-border bg-surface overflow-hidden transition-all duration-200 hover:border-accent/50 hover:shadow-lg hover:shadow-accent/5">
      <div>
        <Link
          href={`/blog/${post.slug}`}
          className="block relative aspect-[16/9] w-full overflow-hidden bg-surface-elevated border-b border-border"
        >
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            priority={priorityImage}
            loading={priorityImage ? undefined : "lazy"}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="!h-full !w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
          <span className="absolute top-3 left-3 inline-flex items-center rounded-full bg-background/85 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-text-primary border border-border">
            {post.categoryName}
          </span>
        </Link>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted mb-2.5">
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {post.date}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
          </div>

          <h3 className="text-lg font-bold tracking-tight text-text-primary leading-snug group-hover:text-accent transition-colors">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h3>

          <p className="mt-2.5 text-sm text-text-secondary leading-relaxed line-clamp-3">
            {post.description}
          </p>

          {post.keywords && post.keywords.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.keywords.slice(0, 3).map((kw) => (
                <span
                  key={kw}
                  className="px-2 py-0.5 rounded-full bg-surface-elevated border border-border text-[10px] font-medium text-text-muted"
                >
                  #{kw.replace(/^#+/, "").replace(/\s+/g, "")}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-border/70 flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-text-muted truncate">{post.author}</span>
        <Link
          href={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1 font-semibold text-accent group-hover:gap-1.5 transition-all shrink-0"
        >
          Read article <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}
