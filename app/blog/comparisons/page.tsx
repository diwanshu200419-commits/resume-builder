import type { Metadata } from "next";
import { buildCategoryMetadata, CategoryArchivePageView } from "@/components/blog/CategoryArchiveView";

export const revalidate = 60;

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: { page?: string };
}): Promise<Metadata> {
  return buildCategoryMetadata("comparisons", searchParams?.page);
}

export default async function ComparisonsCategoryPage({
  searchParams,
}: {
  searchParams?: { page?: string };
}) {
  return <CategoryArchivePageView slug="comparisons" pageParam={searchParams?.page} />;
}
