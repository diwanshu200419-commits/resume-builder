import type { Metadata } from "next";
import { buildCategoryMetadata, CategoryArchivePageView } from "@/components/blog/CategoryArchiveView";

export const revalidate = 60;

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: { page?: string };
}): Promise<Metadata> {
  return buildCategoryMetadata("tutorials", searchParams?.page);
}

export default async function TutorialsCategoryPage({
  searchParams,
}: {
  searchParams?: { page?: string };
}) {
  return <CategoryArchivePageView slug="tutorials" pageParam={searchParams?.page} />;
}
