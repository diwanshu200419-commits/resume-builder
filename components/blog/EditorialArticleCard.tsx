import Link from "next/link";
import Image from "next/image";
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
    <article className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white overflow-hidden transition-colors hover:border-neutral-400">
      <div>
        <Link
          href={`/blog/${post.slug}`}
          className="block relative aspect-[16/9] w-full overflow-hidden bg-neutral-100 border-b border-neutral-200"
        >
          <Image
            src={cover.src}
            alt={cover.alt}
            width={1200}
            height={675}
            priority={priorityImage}
            loading={priorityImage ? undefined : "lazy"}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="absolute top-3 left-3 inline-block rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-900 border border-neutral-200">
            {post.categoryName}
          </span>
        </Link>

        <div className="p-5 sm:p-6 space-y-2.5">
          <h3 className="text-lg font-bold tracking-tight text-neutral-950 leading-snug group-hover:text-neutral-700 transition-colors">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h3>
          <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3">
            {post.description}
          </p>
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-500">
        <span className="font-medium text-neutral-700 truncate max-w-[55%]">{post.author}</span>
        <div className="flex items-center gap-2 shrink-0">
          <span>{post.readTime}</span>
          <span>·</span>
          <time dateTime={post.date}>{post.date}</time>
        </div>
      </div>
    </article>
  );
}
