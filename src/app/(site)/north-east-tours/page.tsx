import type { Metadata } from "next";
import { CategoryCatalog, getCategoryPage } from "@/components/catalog/category-catalog";
import type { PageSearchParams } from "@/lib/catalog/search-params";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "North East Tours",
  description: "Browse North East journeys currently published by Sankalp Holidays.",
  alternates: { canonical: "/north-east-tours" },
};

export default async function NorthEastToursPage({ searchParams }: { searchParams: Promise<PageSearchParams> }) {
  return <CategoryCatalog page={getCategoryPage("north_east")} searchParams={await searchParams} />;
}
