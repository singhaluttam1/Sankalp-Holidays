import type { Metadata } from "next";
import {
  CatalogBreadcrumbs,
  CatalogHeading,
  CatalogIssueNotice,
  CatalogPagination,
  EmptyCatalogue,
  PackageFilters,
  PackageGrid,
} from "@/components/catalog/catalog-ui";
import { firstSearchValue, parseCatalogQuery, toURLSearchParams, type PageSearchParams } from "@/lib/catalog/search-params";
import { listPublishedDestinations } from "@/modules/destinations/services/destination.service";
import { parsePublicPackageListQuery } from "@/modules/packages/schemas/public-query";
import { listPublishedPackages } from "@/modules/packages/services/package.service";
import { getAllStitchPreviewPackages, isStitchDesignPreview, stitchPreviewDestinations } from "@/config/stitch-preview-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tour Packages",
  description: "Explore published tour packages from Sankalp Holidays.",
  alternates: { canonical: "/packages" },
};

type PackagesPageProps = {
  searchParams: Promise<PageSearchParams>;
};

export default async function PackagesPage({ searchParams }: PackagesPageProps) {
  const requested = toURLSearchParams(await searchParams);
  const parsed = parseCatalogQuery(requested, parsePublicPackageListQuery);
  const activeParams = parsed.issues.length > 0 ? new URLSearchParams() : requested;
  const preview = isStitchDesignPreview();
  const [databaseResult, databaseDestinations] = preview
    ? [null, null]
    : await Promise.all([listPublishedPackages(parsed.value), listPublishedDestinations({ page: 1, limit: 50 })]);
  let allPackages = databaseResult?.data ?? getAllStitchPreviewPackages();
  if (preview) {
    const query = parsed.value;
    if (query.category) allPackages = allPackages.filter((item) => item.category === query.category);
    if (query.destinationSlug) allPackages = allPackages.filter((item) => item.destinations.some((destination) => destination.slug === query.destinationSlug));
    if (query.minPricePaise !== undefined) allPackages = allPackages.filter((item) => item.priceFrom !== undefined && item.priceFrom >= query.minPricePaise!);
    if (query.maxPricePaise !== undefined) allPackages = allPackages.filter((item) => item.priceFrom !== undefined && item.priceFrom <= query.maxPricePaise!);
    if (query.sort === "price_asc") allPackages = [...allPackages].sort((a, b) => (a.priceFrom ?? 0) - (b.priceFrom ?? 0));
    if (query.sort === "price_desc") allPackages = [...allPackages].sort((a, b) => (b.priceFrom ?? 0) - (a.priceFrom ?? 0));
  }
  const totalPages = databaseResult?.pagination.totalPages ?? Math.max(1, Math.ceil(allPackages.length / parsed.value.limit));
  const packages = preview
    ? allPackages.slice((parsed.value.page - 1) * parsed.value.limit, parsed.value.page * parsed.value.limit)
    : allPackages;
  const destinations = databaseDestinations?.data ?? stitchPreviewDestinations;

  return (
    <main className="catalog-page" id="main-content">
      <section className="catalog-section">
        <div className="container-shell">
          <CatalogBreadcrumbs items={[{ label: "Home", href: "/" }, { label: "Tour packages" }]} />
          <CatalogHeading
            description="Explore journeys currently published by Sankalp Holidays. Prices, dates and inclusions are confirmed with the team for your travel plans."
            eyebrow="Thoughtfully planned journeys"
            title="Find a trip that feels like yours."
          />
          <CatalogIssueNotice issues={parsed.issues} />
          <PackageFilters
            category={parsed.value.category}
            destination={firstSearchValue(activeParams, "destination")}
            destinations={destinations}
            maxPrice={firstSearchValue(activeParams, "maxPrice")}
            minPrice={firstSearchValue(activeParams, "minPrice")}
            sort={parsed.value.sort}
          />
        </div>
      </section>

      <section className="catalog-section pt-0">
        <div className="container-shell">
          {allPackages.length > 0 ? (
            <>
              <PackageGrid packages={packages} />
              <CatalogPagination
                page={parsed.value.page}
                params={activeParams}
                pathname="/packages"
                totalPages={totalPages}
              />
            </>
          ) : (
            <EmptyCatalogue
              description="No published packages match these filters. Reset the filters or contact Sankalp Holidays to discuss a tailor-made trip."
              href="/#contact"
              title="No published packages found"
            />
          )}
        </div>
      </section>
    </main>
  );
}
