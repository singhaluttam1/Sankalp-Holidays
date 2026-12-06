import type { Metadata } from "next";
import {
  CatalogBreadcrumbs,
  CatalogHeading,
  CatalogIssueNotice,
  CatalogPagination,
  DestinationFilters,
  DestinationGrid,
  EmptyCatalogue,
} from "@/components/catalog/catalog-ui";
import { formatRegionLabel, parseCatalogQuery, toURLSearchParams, type PageSearchParams } from "@/lib/catalog/search-params";
import { parsePublicDestinationListQuery } from "@/modules/destinations/schemas/public-query";
import { listPublishedDestinations } from "@/modules/destinations/services/destination.service";
import { isStitchDesignPreview, stitchPreviewDestinations } from "@/config/stitch-preview-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Destinations",
  description: "Explore destinations currently published by Sankalp Holidays.",
  alternates: { canonical: "/destinations" },
};

type DestinationsPageProps = {
  searchParams: Promise<PageSearchParams>;
};

export default async function DestinationsPage({ searchParams }: DestinationsPageProps) {
  const requested = toURLSearchParams(await searchParams);
  const parsed = parseCatalogQuery(requested, parsePublicDestinationListQuery);
  const activeParams = parsed.issues.length > 0 ? new URLSearchParams() : requested;
  const preview = isStitchDesignPreview();
  const [databaseResult, databaseAllRegions] = preview
    ? [null, null]
    : await Promise.all([listPublishedDestinations(parsed.value), listPublishedDestinations({ page: 1, limit: 50 })]);
  let allDestinations = databaseResult?.data ?? stitchPreviewDestinations;
  if (preview) {
    if (parsed.value.category) allDestinations = allDestinations.filter((item) => item.category === parsed.value.category);
    if (parsed.value.region) allDestinations = allDestinations.filter((item) => item.region === parsed.value.region);
  }
  const totalPages = databaseResult?.pagination.totalPages ?? Math.max(1, Math.ceil(allDestinations.length / parsed.value.limit));
  const destinations = preview
    ? allDestinations.slice((parsed.value.page - 1) * parsed.value.limit, parsed.value.page * parsed.value.limit)
    : allDestinations;
  const regions = [...new Set((databaseAllRegions?.data ?? stitchPreviewDestinations).map((destination) => destination.region))]
    .sort((a, b) => a.localeCompare(b))
    .map((key) => ({ key, label: formatRegionLabel(key) }));

  return (
    <main className="catalog-page" id="main-content">
      <section className="catalog-section">
        <div className="container-shell">
          <CatalogBreadcrumbs items={[{ label: "Home", href: "/" }, { label: "Destinations" }]} />
          <CatalogHeading
            description="Browse destinations published by Sankalp Holidays. Place details and package availability are shown only when the business has approved them for the public site."
            eyebrow="Find your place"
            title="A world of journeys, starting here."
          />
          <CatalogIssueNotice issues={parsed.issues} />
          <DestinationFilters
            category={parsed.value.category}
            region={parsed.value.region}
            regions={regions}
          />
        </div>
      </section>

      <section className="catalog-section pt-0">
        <div className="container-shell">
          {allDestinations.length > 0 ? (
            <>
              <DestinationGrid destinations={destinations} />
              <CatalogPagination
                page={parsed.value.page}
                params={activeParams}
                pathname="/destinations"
                totalPages={totalPages}
              />
            </>
          ) : (
            <EmptyCatalogue
              description="No destinations match this selection yet. Clear the filters or contact the team to plan a journey around your preferred place."
              href="/#contact"
              title="No published destinations found"
            />
          )}
        </div>
      </section>
    </main>
  );
}
