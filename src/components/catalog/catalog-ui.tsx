import Image from "next/image";
import Link from "next/link";
import type { DestinationPublicSummary } from "@/modules/destinations/types/destination";
import type { PackageCategory, PackagePublicSummary } from "@/modules/packages/types/package";
import { ButtonLink } from "@/components/ui/button-link";
import type { ValidationIssue } from "@/lib/validation/public-query";

const categoryLabels: Record<PackagePublicSummary["category"], string> = {
  domestic: "Domestic tour",
  international: "International tour",
  pilgrimage: "Pilgrimage tour",
  north_east: "North East tour",
  group: "Group tour",
};

export function getPublicImageUrl(url?: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("/") && !url.startsWith("//")) return url;

  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}

export function CatalogImage({
  url,
  alt,
  className = "",
  sizes,
}: {
  url?: string;
  alt: string;
  className?: string;
  sizes: string;
}) {
  const safeUrl = getPublicImageUrl(url);

  return (
    <div className={`catalog-image relative overflow-hidden ${className}`}>
      {safeUrl ? (
        <Image
          alt={alt}
          className="object-cover"
          fill
          sizes={sizes}
          src={safeUrl}
          unoptimized
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_15%,rgba(166,181,162,0.42),transparent_45%),linear-gradient(135deg,#183f35,#002920)]"
        />
      )}
    </div>
  );
}

export function CatalogBreadcrumbs({
  items,
  className = "",
}: {
  items: Array<{ label: string; href?: string }>;
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={`catalog-breadcrumbs ${className}`}>
      <ol>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            {index > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href && index < items.length - 1 ? (
              <Link href={item.href}>{item.label}</Link>
            ) : (
              <span aria-current={index === items.length - 1 ? "page" : undefined}>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function CatalogHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="catalog-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}

export function EmptyCatalogue({
  title,
  description,
  href = "/#contact",
  action = "Talk to the team",
}: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  return (
    <section className="catalog-empty" aria-live="polite">
      <span aria-hidden="true" className="catalog-empty__mark">✦</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <ButtonLink href={href} variant="outline">
        {action} <span aria-hidden="true">↗</span>
      </ButtonLink>
    </section>
  );
}

export function CatalogIssueNotice({ issues }: { issues: ValidationIssue[] }) {
  if (issues.length === 0) return null;

  return (
    <p className="catalog-issue" role="status">
      Some filters were not valid, so the unfiltered catalogue is shown. Adjust them and try again.
    </p>
  );
}

export function DestinationCard({ destination }: { destination: DestinationPublicSummary }) {
  const cover = [...destination.images].sort((a, b) => a.sortOrder - b.sortOrder)[0];

  return (
    <article className="destination-tile">
      <Link aria-label={`Explore ${destination.name}`} href={`/destinations/${destination.slug}`}>
        <CatalogImage
          alt={cover?.altText ?? ""}
          className="destination-tile__image"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          url={cover?.url}
        />
        <div className="destination-tile__body">
          <p className="eyebrow">
            {destination.region} · {destination.country}
            {destination.id.startsWith("stitch-") ? <span> · Illustrative</span> : null}
          </p>
          <h3>{destination.name}</h3>
          <p>{destination.shortDescription}</p>
          <span className="catalog-text-link">Explore destination <span aria-hidden="true">↗</span></span>
        </div>
      </Link>
    </article>
  );
}

export function formatDuration({ days, nights }: PackagePublicSummary["duration"]): string {
  const nightLabel = nights === 1 ? "night" : "nights";
  const dayLabel = days === 1 ? "day" : "days";
  return `${nights} ${nightLabel} · ${days} ${dayLabel}`;
}

export function formatStartingPrice(priceFrom: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: priceFrom % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(priceFrom / 100);
}

export function PackageCard({ packageItem }: { packageItem: PackagePublicSummary }) {
  const cover =
    packageItem.images.find((image) => image.isCover && image.url) ??
    [...packageItem.images].sort((a, b) => a.sortOrder - b.sortOrder)[0];
  const destinationNames = packageItem.destinations.map((destination) => destination.name);
  const isIllustrative = packageItem.id.startsWith("stitch-");

  return (
    <article className="package-tile">
      <Link className="package-tile__cover-link" href={`/packages/${packageItem.slug}`}>
        <CatalogImage
          alt={cover?.altText ?? ""}
          className="package-tile__image"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          url={cover?.url}
        />
        {packageItem.featured ? <span className="package-tile__featured">Featured</span> : null}
        {isIllustrative ? <span className="package-tile__illustrative-label">Illustrative</span> : null}
      </Link>
      <div className="package-tile__body">
        <p className="eyebrow">
          {destinationNames.length > 0 ? destinationNames.join(" · ") : categoryLabels[packageItem.category]}
        </p>
        <h3><Link href={`/packages/${packageItem.slug}`}>{packageItem.title}</Link></h3>
        {packageItem.summary ? <p className="package-tile__summary">{packageItem.summary}</p> : null}
        <div className="package-tile__meta">
          <span>{formatDuration(packageItem.duration)}</span>
          <span>{categoryLabels[packageItem.category]}</span>
        </div>
        <div className="package-tile__price">
          {packageItem.priceFrom !== undefined ? (
            <>
              <span>Starting from</span>
              <strong>{formatStartingPrice(packageItem.priceFrom)}</strong>
            </>
          ) : (
            <span>{packageItem.pricingNote ?? "Current pricing on enquiry"}</span>
          )}
        </div>
        <Link className="package-tile__action" href={`/packages/${packageItem.slug}`}>
          View journey <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}

export function PackageGrid({ packages }: { packages: PackagePublicSummary[] }) {
  return (
    <div className="package-grid">
      {packages.map((packageItem) => (
        <PackageCard key={packageItem.id} packageItem={packageItem} />
      ))}
    </div>
  );
}

export function DestinationGrid({ destinations }: { destinations: DestinationPublicSummary[] }) {
  return (
    <div className="destination-grid">
      {destinations.map((destination) => (
        <DestinationCard destination={destination} key={destination.id} />
      ))}
    </div>
  );
}

export function CatalogPagination({
  pathname,
  params,
  page,
  totalPages,
}: {
  pathname: string;
  params: URLSearchParams;
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pageHref = (nextPage: number) => {
    const next = new URLSearchParams(params);
    if (nextPage === 1) next.delete("page");
    else next.set("page", String(nextPage));
    const query = next.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  return (
    <nav aria-label="Pagination" className="catalog-pagination">
      {page > 1 ? <Link href={pageHref(page - 1)}>← Previous</Link> : <span aria-disabled="true">← Previous</span>}
      <p>Page {page} of {totalPages}</p>
      {page < totalPages ? <Link href={pageHref(page + 1)}>Next →</Link> : <span aria-disabled="true">Next →</span>}
    </nav>
  );
}

export function PackageFilters({
  destinations,
  category,
  destination,
  sort,
  minPrice,
  maxPrice,
  action = "/packages",
  lockCategory = false,
}: {
  destinations: DestinationPublicSummary[];
  category?: PackageCategory;
  destination?: string;
  sort: string;
  minPrice?: string;
  maxPrice?: string;
  action?: string;
  lockCategory?: boolean;
}) {
  return (
    <form action={action} className="catalog-filterbar">
      {lockCategory && category ? <input name="category" type="hidden" value={category} /> : null}
      {lockCategory && category ? (
        <div className="catalog-filter-fixed">
          <span>Tour type</span>
          <strong>{categoryLabels[category]}</strong>
        </div>
      ) : (
        <label>
          <span>Tour type</span>
          <select defaultValue={category ?? ""} name="category">
            <option value="">All tour types</option>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      )}
      <label>
        <span>Destination</span>
        <select defaultValue={destination ?? ""} name="destination">
          <option value="">All destinations</option>
          {destinations.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select>
      </label>
      <label>
        <span>Sort by</span>
        <select defaultValue={sort} name="sort">
          <option value="featured">Featured first</option>
          <option value="newest">Recently updated</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </label>
      <label>
        <span>Minimum price (₹)</span>
        <input defaultValue={minPrice} min="0" name="minPrice" step="0.01" type="number" />
      </label>
      <label>
        <span>Maximum price (₹)</span>
        <input defaultValue={maxPrice} min="0" name="maxPrice" step="0.01" type="number" />
      </label>
      <button type="submit">Apply filters <span aria-hidden="true">→</span></button>
    </form>
  );
}

export function DestinationFilters({
  category,
  region,
  regions,
  action = "/destinations",
}: {
  category?: "domestic" | "international";
  region?: string;
  regions: Array<{ key: string; label: string }>;
  action?: string;
}) {
  return (
    <form action={action} className="catalog-filterbar catalog-filterbar--destinations">
      <label>
        <span>Destination type</span>
        <select defaultValue={category ?? ""} name="category">
          <option value="">All destinations</option>
          <option value="domestic">Domestic</option>
          <option value="international">International</option>
        </select>
      </label>
      <label>
        <span>Region</span>
        <select defaultValue={region ?? ""} name="region">
          <option value="">All regions</option>
          {regions.map((item) => (
            <option key={item.key} value={item.key}>{item.label}</option>
          ))}
        </select>
      </label>
      <button type="submit">Apply filters <span aria-hidden="true">→</span></button>
    </form>
  );
}
