import type { Metadata } from "next";
import { CategoryCatalog, getCategoryPage } from "@/components/catalog/category-catalog";
import type { PageSearchParams } from "@/lib/catalog/search-params";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Pilgrimage Tours",
  description: "Browse pilgrimage journeys currently published by Sankalp Holidays.",
  alternates: { canonical: "/pilgrimage-tours" },
};

export default async function PilgrimageToursPage({ searchParams }: { searchParams: Promise<PageSearchParams> }) {
  return <CategoryCatalog page={getCategoryPage("pilgrimage")} searchParams={await searchParams} />;
}
