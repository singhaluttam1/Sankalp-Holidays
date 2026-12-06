import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CatalogBreadcrumbs,
  CatalogImage,
  formatDuration,
  formatStartingPrice,
  PackageGrid,
} from "@/components/catalog/catalog-ui";
import { ButtonLink } from "@/components/ui/button-link";
import { ReviewSubmissionForm } from "@/components/catalog/review-submission-form";
import { company } from "@/config/site-content";
import { parsePublicSlug, RequestValidationError } from "@/lib/validation/public-query";
import { getPublishedPackageBySlug } from "@/modules/packages/services/package.service";
import type { PackageCategory } from "@/modules/packages/types/package";
import { getStitchPreviewPackage, isStitchDesignPreview } from "@/config/stitch-preview-content";
import { listPublicPackageReviews } from "@/modules/reviews/services/public-review.service";
import { getPublicSiteSettings } from "@/modules/settings/services/public-site-settings.service";

export const dynamic = "force-dynamic";

type PackagePageProps = {
  params: Promise<{ slug: string }>;
};

const getPackage = cache((slug: string) => getPublishedPackageBySlug(slug));

const categoryLabels: Record<PackageCategory, string> = {
  domestic: "Domestic tour",
  international: "International tour",
  pilgrimage: "Pilgrimage tour",
  north_east: "North East tour",
  group: "Group tour",
};

function readSlug(value: string): string | null {
  try {
    return parsePublicSlug(value);
  } catch (error) {
    if (error instanceof RequestValidationError) return null;
    throw error;
  }
}

function canonicalPath(path: string | undefined, fallback: string): string {
  return path && path.startsWith("/") && !path.startsWith("//") ? path : fallback;
}

function dateLabel(value: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(value);
}

export async function generateMetadata({ params }: PackagePageProps): Promise<Metadata> {
  const slug = readSlug((await params).slug);
  if (!slug) return { title: "Package not found", robots: { index: false } };

  const packageItem = (isStitchDesignPreview() ? getStitchPreviewPackage(slug) : null) ?? await getPackage(slug);
  if (!packageItem) return { title: "Package not found", robots: { index: false } };

  const fallback = `/packages/${packageItem.slug}`;
  return {
    title: packageItem.seo?.title ?? packageItem.title,
    description: packageItem.seo?.description ?? packageItem.summary ?? `Explore ${packageItem.title} with Sankalp Holidays.`,
    alternates: { canonical: canonicalPath(packageItem.seo?.canonicalPath, fallback) },
    robots: packageItem.seo?.indexable === false ? { index: false, follow: true } : undefined,
  };
}

export default async function PackagePage({ params }: PackagePageProps) {
  const slug = readSlug((await params).slug);
  if (!slug) notFound();
  const packageItem = (isStitchDesignPreview() ? getStitchPreviewPackage(slug) : null) ?? await getPackage(slug);
  if (!packageItem) notFound();
  const isIllustrativePackage = packageItem.id.startsWith("stitch-");

  const cover =
    packageItem.images.find((image) => image.isCover && image.url) ??
    [...packageItem.images].sort((a, b) => a.sortOrder - b.sortOrder)[0];
  const otherImages = packageItem.images.filter((image) => image !== cover && image.url);
  const primaryDestination = packageItem.destinations[0];
  const inquiryHref = `/?package=${encodeURIComponent(packageItem.slug)}#contact`;
  const mealSummary = [...new Set(packageItem.itinerary.flatMap((day) => day.meals))];
  const publicReviews = isStitchDesignPreview() ? { items: [], total: 0 } : await listPublicPackageReviews(packageItem.id, { page: 1, limit: 6 });
  const siteSettings = isStitchDesignPreview() ? null : await getPublicSiteSettings().catch((error: unknown) => { const errorName = error instanceof Error ? error.name : "UnknownError"; console.error(`[Package Detail] Managed settings unavailable (${errorName}).`); return null; });
  const contactPhone = siteSettings ? siteSettings.phones?.[0] : company.phone;

  return (
    <main className="package-detail catalog-page" id="main-content">
      <section className="catalog-section">
        <div className="container-shell">
          <CatalogBreadcrumbs items={[
            { label: "Home", href: "/" },
            { label: "Tour packages", href: "/packages" },
            ...(primaryDestination
              ? [{ label: primaryDestination.name, href: `/destinations/${primaryDestination.slug}` }]
              : []),
            { label: packageItem.title },
          ]} />

          <div className="package-detail__intro">
            <div className="package-detail__hero-copy">
              <p className="eyebrow">
                {packageItem.destinations.map((destination) => destination.name).join(" · ") || categoryLabels[packageItem.category]}
              </p>
              <h1>{packageItem.title}</h1>
              {packageItem.summary ? <p>{packageItem.summary}</p> : null}
              <div className="package-detail__meta">
                <span>{formatDuration(packageItem.duration)}</span>
                <span>{categoryLabels[packageItem.category]}</span>
                {packageItem.startLocation ? <span>Starts: {packageItem.startLocation}</span> : null}
                {packageItem.endLocation ? <span>Ends: {packageItem.endLocation}</span> : null}
              </div>
            </div>
            <aside className="package-detail__fare-card" aria-label="Package price and enquiry">
              <p className="eyebrow">Starting price</p>
              {isIllustrativePackage ? <small className="package-detail__illustrative-note">Illustrative package · confirm details with our team</small> : null}
              {packageItem.priceFrom !== undefined ? <strong>{formatStartingPrice(packageItem.priceFrom)}</strong> : <strong>Ask for a current quote</strong>}
              {packageItem.pricingNote ? <p>{packageItem.pricingNote}</p> : null}
              <ButtonLink className="w-full" href={inquiryHref} variant="primary">Enquire about this package <span aria-hidden="true">↗</span></ButtonLink>
            </aside>
          </div>

          {cover ? (
            <div className="package-detail__photo-grid" aria-label="Package photos">
              {[cover, ...otherImages].slice(0, 4).map((image, index) => (
                <CatalogImage
                  alt={image.altText}
                  className={`package-detail__gallery-image package-detail__gallery-image--${index + 1}`}
                  key={`${image.url}-${index}`}
                  sizes="(max-width: 640px) 100vw, 50vw"
                  url={image.url}
                />
              ))}
            </div>
          ) : null}

          <div className="package-detail__facts" aria-label="Trip information">
            <div><span>Duration</span><strong>{formatDuration(packageItem.duration)}</strong></div>
            {packageItem.startLocation || packageItem.endLocation ? <div><span>Start / end</span><strong>{[packageItem.startLocation, packageItem.endLocation].filter(Boolean).join(" · ")}</strong></div> : null}
            {packageItem.accommodation ? <div><span>Stay</span><strong>{packageItem.accommodation}</strong></div> : null}
            {packageItem.transportation ? <div><span>Transport</span><strong>{packageItem.transportation}</strong></div> : null}
            {mealSummary.length > 0 ? <div><span>Meals listed</span><strong>{mealSummary.join(" · ")}</strong></div> : null}
          </div>

          <div className="package-detail__content">
            <article className="package-detail__copy">
              {packageItem.description ? (
                <section className="package-detail__section">
                  <p className="eyebrow">About this journey</p>
                  <h2>Trip overview</h2>
                  {packageItem.description.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </section>
              ) : null}

              {packageItem.highlights.length > 0 ? (
                <section className="package-detail__section">
                  <p className="eyebrow">At a glance</p>
                  <h2>Signature experiences</h2>
                  <div className="package-highlight-grid">
                    {packageItem.highlights.map((highlight, index) => (
                      <article className="package-highlight-card" key={highlight}>
                        <span aria-hidden="true">0{index + 1}</span>
                        <h3>{highlight}</h3>
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}

              {packageItem.itinerary.length > 0 ? (
                <section className="package-detail__section">
                  <p className="eyebrow">Plan by day</p>
                  <h2>Suggested itinerary</h2>
                  <ol className="itinerary-list">
                    {packageItem.itinerary.map((day) => (
                      <li className="itinerary-item" key={day.dayNumber}>
                        <span aria-hidden="true" className="itinerary-item__day">{day.dayNumber}</span>
                        <h3>Day {day.dayNumber} · {day.title}</h3>
                        <p>{day.description}</p>
                        {day.places.length > 0 ? <p><strong>Places:</strong> {day.places.join(", ")}</p> : null}
                        {day.meals.length > 0 ? <p><strong>Meals:</strong> {day.meals.join(", ")}</p> : null}
                        {day.accommodation ? <p><strong>Stay:</strong> {day.accommodation}</p> : null}
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}

              {packageItem.accommodation ? (
                <section className="package-detail__section">
                  <p className="eyebrow">Stay details</p>
                  <h2>Accommodation</h2>
                  <p>{packageItem.accommodation}</p>
                </section>
              ) : null}

              {packageItem.transportation ? (
                <section className="package-detail__section">
                  <p className="eyebrow">Getting around</p>
                  <h2>Transportation</h2>
                  <p>{packageItem.transportation}</p>
                </section>
              ) : null}

              {packageItem.inclusions.length > 0 || packageItem.exclusions.length > 0 ? (
                <section className="package-detail__section">
                  <p className="eyebrow">Package details</p>
                  <h2>What to expect</h2>
                  <div className="package-detail__lists">
                    {packageItem.inclusions.length > 0 ? (
                      <div>
                        <h3>Included</h3>
                        <ul className="catalog-list">{packageItem.inclusions.map((item) => <li key={item}>{item}</li>)}</ul>
                      </div>
                    ) : null}
                    {packageItem.exclusions.length > 0 ? (
                      <div>
                        <h3>Not included</h3>
                        <ul className="catalog-list">{packageItem.exclusions.map((item) => <li key={item}>{item}</li>)}</ul>
                      </div>
                    ) : null}
                  </div>
                </section>
              ) : null}

              {packageItem.departureDates.length > 0 ? (
                <section className="package-detail__section">
                  <p className="eyebrow">Travel dates</p>
                  <h2>Published departures</h2>
                  <ul className="catalog-list">
                    {packageItem.departureDates.map((date) => (
                      <li key={`${date.startDate.toISOString()}-${date.endDate?.toISOString() ?? "open"}`}>
                        {dateLabel(date.startDate)}{date.endDate ? ` – ${dateLabel(date.endDate)}` : ""}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <section className="package-detail__section package-detail__reviews" aria-labelledby="package-reviews-heading">
                <p className="eyebrow">Traveller feedback</p>
                <h2 id="package-reviews-heading">Honest reflections</h2>
                {publicReviews?.items.length ? <ul className="mt-5 space-y-4">{publicReviews.items.map((review) => <li className="rounded-xl border border-[#d2d8d4] bg-white p-5" key={review.id}><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold text-[#252b29]">{review.customerName}</p><span className="text-sm text-[#546252]">{review.rating} / 5{review.verifiedTraveller ? " · Verified traveller" : ""}</span></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#59635e]">{review.reviewText}</p>{review.travelDate ? <time className="mt-3 block text-xs text-[#78817c]">Travelled {dateLabel(new Date(review.travelDate))}</time> : null}</li>)}</ul> : <p>Approved reviews for this package will appear here when they are available.</p>}
                <a className="home-text-link" href={company.googleReviewsHref} rel="noreferrer" target="_blank">
                  Read Google reviews <span aria-hidden="true">↗</span>
                </a>
                <div className="mt-8 border-t border-[#d2d8d4] pt-7"><h3 className="font-display text-2xl">Share your experience</h3><p className="mt-2 text-sm text-[#59635e]">Only customers who have travelled with Sankalp Holidays should submit a review for this package.</p><ReviewSubmissionForm packageId={packageItem.id} packageTitle={packageItem.title} /></div>
              </section>
            </article>

            <aside className="package-detail__enquiry" aria-label="Package enquiry">
              {packageItem.priceFrom !== undefined ? (
                <>
                  <span>Starting from</span>
                  <strong>{formatStartingPrice(packageItem.priceFrom)}</strong>
                </>
              ) : (
                <strong>Ask for a current quote</strong>
              )}
              {packageItem.pricingNote ? <p>{packageItem.pricingNote}</p> : null}
              <p>Final rates and availability depend on your travel dates and confirmed arrangements.</p>
              <ButtonLink className="w-full" href={inquiryHref} variant="primary">Enquire about this trip <span aria-hidden="true">↗</span></ButtonLink>
              {contactPhone ? <a className="package-detail__phone" href={`tel:${contactPhone.replace(/[^+\d]/g, "")}`}>Call {contactPhone}</a> : null}
            </aside>
          </div>
        </div>
      </section>

      {packageItem.relatedPackages.length > 0 ? (
        <section className="catalog-section pt-0" aria-labelledby="related-packages-heading">
          <div className="container-shell">
            <div className="catalog-section__head">
              <div>
                <p className="eyebrow">Keep exploring</p>
                <h2 id="related-packages-heading">Related journeys</h2>
              </div>
            </div>
            <PackageGrid packages={packageItem.relatedPackages} />
          </div>
        </section>
      ) : null}

      <section className="package-final-cta bg-brand text-white" aria-labelledby="package-final-cta-heading">
        <div className="container-shell package-final-cta__inner">
          <div>
            <p className="eyebrow eyebrow--light">Plan your journey</p>
            <h2 id="package-final-cta-heading">Ready to discuss {packageItem.title}?</h2>
            <p>Ask the Sankalp Holidays team about current dates, inclusions and a quote for your plans.</p>
          </div>
          <ButtonLink href={inquiryHref} variant="light">Enquire about this package <span aria-hidden="true">↗</span></ButtonLink>
        </div>
      </section>
    </main>
  );
}
