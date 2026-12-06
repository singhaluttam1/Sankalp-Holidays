import type { Metadata } from "next";
import { CategoryCatalog, getCategoryPage } from "@/components/catalog/category-catalog";
import type { PageSearchParams } from "@/lib/catalog/search-params";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "International Tours",
  description: "Browse international tours currently published by Sankalp Holidays.",
  alternates: { canonical: "/international-tours" },
};

export default async function InternationalToursPage({ searchParams }: { searchParams: Promise<PageSearchParams> }) {
  return <CategoryCatalog page={getCategoryPage("international")} searchParams={await searchParams} />;
}
