import type { Metadata } from "next";
import { CategoryCatalog, getCategoryPage } from "@/components/catalog/category-catalog";
import type { PageSearchParams } from "@/lib/catalog/search-params";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Domestic Tours",
  description: "Browse domestic tours currently published by Sankalp Holidays.",
  alternates: { canonical: "/domestic-tours" },
};

export default async function DomesticToursPage({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>;
}) {
  return <CategoryCatalog page={getCategoryPage("domestic")} searchParams={await searchParams} />;
}
