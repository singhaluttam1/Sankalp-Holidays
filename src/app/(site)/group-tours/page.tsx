import type { Metadata } from "next";
import { CategoryCatalog, getCategoryPage } from "@/components/catalog/category-catalog";
import type { PageSearchParams } from "@/lib/catalog/search-params";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Group Tours",
  description: "Browse group journeys currently published by Sankalp Holidays.",
  alternates: { canonical: "/group-tours" },
};

export default async function GroupToursPage({ searchParams }: { searchParams: Promise<PageSearchParams> }) {
  return <CategoryCatalog page={getCategoryPage("group")} searchParams={await searchParams} />;
}
