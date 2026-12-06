import Link from "next/link";
import { catalogCategoryPages, type CatalogCategoryPage } from "@/config/catalog-content";
import {
  CatalogBreadcrumbs,
  CatalogHeading,
  CatalogImage,
  CatalogIssueNotice,
  CatalogPagination,
  EmptyCatalogue,
  PackageFilters,
  PackageGrid,
} from "@/components/catalog/catalog-ui";
import { ButtonLink } from "@/components/ui/button-link";
import { firstSearchValue, parseCatalogQuery, toURLSearchParams, type PageSearchParams } from "@/lib/catalog/search-params";
import { listPublishedDestinations } from "@/modules/destinations/services/destination.service";
import { parsePublicPackageListQuery } from "@/modules/packages/schemas/public-query";
import { listPublishedPackages } from "@/modules/packages/services/package.service";
import {
  isStitchDesignPreview,
  stitchDomesticPackages,
  stitchHomepagePackages,
  stitchPreviewDestinations,
} from "@/config/stitch-preview-content";

export async function CategoryCatalog({
  page,
  searchParams,
}: {
  page: CatalogCategoryPage;
  searchParams: PageSearchParams;
}) {
  const requested = toURLSearchParams(searchParams);
  requested.set("category", page.category);

  const fallback = new URLSearchParams({ category: page.category });
  const parsed = parseCatalogQuery(requested, parsePublicPackageListQuery, fallback);
  const activeParams = parsed.issues.length > 0 ? fallback : requested;
  const query = parsed.value;

  const preview = isStitchDesignPreview();
  const isDomestic = page.category === "domestic";
  let databasePackages: Awaited<ReturnType<typeof listPublishedPackages>> | null = null;
  let databaseDestinations: Awaited<ReturnType<typeof listPublishedDestinations>> | null = null;
  let categoryHasPublishedPackages = false;
  if (preview) {
    try {
      const [filtered, destinations, categoryRecords] = await Promise.all([
        listPublishedPackages(query),
        listPublishedDestinations({ page: 1, limit: 50 }),
        listPublishedPackages({ page: 1, limit: 1, sort: "featured", category: page.category }),
      ]);
      databasePackages = filtered;
      databaseDestinations = destinations;
      categoryHasPublishedPackages = categoryRecords.pagination.total > 0;
    } catch (error) {
      const errorName = error instanceof Error ? error.name : "UnknownError";
      console.error(`[Category preview] Published MongoDB content unavailable (${errorName}); showing labelled Stitch fixtures.`);
    }
  } else {
    [databasePackages, databaseDestinations] = await Promise.all([
      listPublishedPackages(query),
      listPublishedDestinations({ page: 1, limit: 50 }),
    ]);
    categoryHasPublishedPackages = true;
  }

  const previewPackages = page.category === "domestic"
    ? stitchDomesticPackages
    : page.category === "pilgrimage"
      ? [stitchHomepagePackages[1]]
      : page.category === "north_east"
        ? [stitchHomepagePackages[2]]
        : [];
  const usePreviewPackages = preview && !categoryHasPublishedPackages;
  let packageData = usePreviewPackages ? previewPackages : databasePackages?.data ?? [];
  if (usePreviewPackages) {
    if (query.destinationSlug) packageData = packageData.filter((item) => item.destinations.some((destination) => destination.slug === query.destinationSlug));
    if (query.minPricePaise !== undefined) packageData = packageData.filter((item) => item.priceFrom !== undefined && item.priceFrom >= query.minPricePaise!);
    if (query.maxPricePaise !== undefined) packageData = packageData.filter((item) => item.priceFrom !== undefined && item.priceFrom <= query.maxPricePaise!);
    if (query.sort === "price_asc") packageData = [...packageData].sort((a, b) => (a.priceFrom ?? 0) - (b.priceFrom ?? 0));
    if (query.sort === "price_desc") packageData = [...packageData].sort((a, b) => (b.priceFrom ?? 0) - (a.priceFrom ?? 0));
  }
  const totalPages = usePreviewPackages
    ? Math.max(1, Math.ceil(packageData.length / query.limit))
    : databasePackages?.pagination.totalPages ?? 0;
  const visiblePackages = usePreviewPackages
    ? packageData.slice((query.page - 1) * query.limit, query.page * query.limit)
    : packageData;
  const destinationOptions = usePreviewPackages
    ? stitchPreviewDestinations
    : databaseDestinations?.data ?? [];

  return (
    <main className={`catalog-page${isDomestic ? " catalog-page--domestic" : ""}`} id="main-content">
      <section className={`catalog-hero${isDomestic ? " catalog-hero--immersive" : ""}`}>
        {isDomestic ? (
          <>
            <CatalogImage
              alt={page.imageAlt}
              className="catalog-hero__backdrop"
              sizes="100vw"
              url={page.image}
            />
            <div aria-hidden="true" className="catalog-hero__veil" />
          </>
        ) : null}
        <div className={`container-shell${isDomestic ? " catalog-hero__container" : ""}`}>
          <CatalogBreadcrumbs
            className={isDomestic ? "catalog-breadcrumbs--light" : ""}
            items={[{ label: "Home", href: "/" }, { label: page.eyebrow }]}
          />
          <div className="catalog-hero__layout">
            <div className="catalog-hero__copy">
              <CatalogHeading
                description={page.description}
                eyebrow={page.eyebrow}
                title={page.title}
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href="/#contact" variant="primary">Plan a trip <span aria-hidden="true">↗</span></ButtonLink>
                <Link className="catalog-text-link" href="/packages">Browse all packages <span aria-hidden="true">→</span></Link>
              </div>
            </div>
            {!isDomestic ? (
              <CatalogImage
                alt={page.imageAlt}
                className="catalog-hero__image"
                sizes="(max-width: 639px) 100vw, 45vw"
                url={page.image}
              />
            ) : null}
          </div>
        </div>
      </section>

      <section className="catalog-section">
        <div className="container-shell">
          <CatalogIssueNotice issues={parsed.issues} />
          <div className="catalog-travel-promises">
            <span><i aria-hidden="true">⌂</i><strong>Handpicked accommodations</strong><small>Details confirmed for each package</small></span>
            <span><i aria-hidden="true">✦</i><strong>Curated itineraries</strong><small>Trip details vary by route</small></span>
            <span><i aria-hidden="true">↗</i><strong>Personal assistance</strong><small>Talk with the Sankalp team</small></span>
          </div>
          {isDomestic ? (
            <div className="domestic-story">
              <div>
                <p className="eyebrow">Domestic Escapes</p>
                <h2>The Subcontinent Reimagined</h2>
              </div>
              <p>Browse the published journeys below. Dates, inclusions and current rates are confirmed with the Sankalp Holidays team.</p>
            </div>
          ) : null}
          <PackageFilters
            action={`/${page.category === "north_east" ? "north-east" : page.category.replaceAll("_", "-")}-tours`}
            category={page.category}
            destination={firstSearchValue(activeParams, "destination")}
            destinations={destinationOptions}
            lockCategory
            maxPrice={firstSearchValue(activeParams, "maxPrice")}
            minPrice={firstSearchValue(activeParams, "minPrice")}
            sort={query.sort}
          />

          <section className="mt-14" aria-labelledby="category-packages-heading">
            <div className="catalog-section__head">
              <div>
                <p className="eyebrow">Published by Sankalp Holidays</p>
                <h2 id="category-packages-heading">Available journeys</h2>
                <p>Dates, inclusions and current rates are confirmed with the team.</p>
              </div>
            </div>
            {packageData.length > 0 ? (
              <>
                <PackageGrid packages={visiblePackages} />
                <CatalogPagination
                  page={query.page}
                  params={activeParams}
                  pathname={`/${page.category === "north_east" ? "north-east" : page.category.replaceAll("_", "-")}-tours`}
                  totalPages={totalPages}
                />
              </>
            ) : (
              <EmptyCatalogue
                action="Ask about a custom trip"
                description="There are no published packages in this collection right now. Contact Sankalp Holidays to discuss your destination and dates."
                title="No published packages yet"
              />
            )}
          </section>
        </div>
      </section>

      {isDomestic ? (
        <>
          <section className="domestic-seasonal bg-sage">
            <div className="container-shell domestic-seasonal__inner">
              <div>
                <p className="eyebrow">Seasonal travel ideas</p>
                <h2>Plan around the dates that suit you.</h2>
                <p>Ask the team about current routes, availability and pricing for your preferred travel dates.</p>
              </div>
              <ButtonLink href="/#contact" variant="primary">Ask about dates <span aria-hidden="true">↗</span></ButtonLink>
            </div>
          </section>
          <section className="domestic-custom-cta bg-canvas">
            <div className="container-shell domestic-custom-cta__inner">
              <div>
                <p className="eyebrow">Plan a custom trip</p>
                <h2>Can’t Find Your Perfect Journey?</h2>
                <p>Share your destination ideas, travel dates and requirements. The Sankalp Holidays team can discuss the available options with you.</p>
              </div>
              <ButtonLink href="/#contact" variant="primary">Plan your custom trip <span aria-hidden="true">↗</span></ButtonLink>
            </div>
          </section>
        </>
      ) : null}
    </main>
  );
}

export function getCategoryPage(category: keyof typeof catalogCategoryPages) {
  return catalogCategoryPages[category];
}
