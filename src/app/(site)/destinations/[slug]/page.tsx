import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CatalogBreadcrumbs,
  CatalogImage,
  DestinationGrid,
  EmptyCatalogue,
  PackageGrid,
} from "@/components/catalog/catalog-ui";
import { ButtonLink } from "@/components/ui/button-link";
import { formatRegionLabel } from "@/lib/catalog/search-params";
import { parsePublicSlug, RequestValidationError } from "@/lib/validation/public-query";
import { getPublishedDestinationBySlug } from "@/modules/destinations/services/destination.service";
import { getStitchPreviewDestination, isStitchDesignPreview } from "@/config/stitch-preview-content";

export const dynamic = "force-dynamic";

type DestinationPageProps = {
  params: Promise<{ slug: string }>;
};

const getDestination = cache((slug: string) => getPublishedDestinationBySlug(slug));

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

export async function generateMetadata({ params }: DestinationPageProps): Promise<Metadata> {
  const slug = readSlug((await params).slug);
  if (!slug) return { title: "Destination not found", robots: { index: false } };

  const destination = (isStitchDesignPreview() ? getStitchPreviewDestination(slug) : null) ?? await getDestination(slug);
  if (!destination) return { title: "Destination not found", robots: { index: false } };

  const fallback = `/destinations/${destination.slug}`;
  return {
    title: destination.seo?.title ?? destination.name,
    description: destination.seo?.description ?? destination.shortDescription,
    alternates: { canonical: canonicalPath(destination.seo?.canonicalPath, fallback) },
    robots: destination.seo?.indexable === false ? { index: false, follow: true } : undefined,
  };
}

export default async function DestinationPage({ params }: DestinationPageProps) {
  const slug = readSlug((await params).slug);
  if (!slug) notFound();
  const destination = (isStitchDesignPreview() ? getStitchPreviewDestination(slug) : null) ?? await getDestination(slug);
  if (!destination) notFound();

  const cover = [...destination.images].sort((a, b) => a.sortOrder - b.sortOrder)[0];
  const categoryLabel = destination.category === "domestic" ? "Domestic" : "International";
  const planningPoints = [
    {
      title: "Route planning",
      description: `Discuss a ${destination.name} route, travel pace and trip length with the Sankalp Holidays team.`,
    },
    {
      title: "Published journeys",
      description: "Review package details currently published for this destination.",
    },
    {
      title: "Dates and pricing",
      description: "Ask the team to confirm current availability, inclusions and pricing for your dates.",
    },
    {
      title: "Personal enquiry",
      description: "Share your preferences directly with the team to discuss a suitable trip.",
    },
  ];

  return (
    <main className="destination-detail catalog-page" id="main-content">
      <section className="destination-detail__hero">
        <CatalogImage
          alt={cover?.altText ?? ""}
          className="destination-detail__photo"
          sizes="100vw"
          url={cover?.url}
        />
        <div aria-hidden="true" className="destination-detail__veil" />
        <div className="container-shell destination-detail__hero-content">
          <CatalogBreadcrumbs className="catalog-breadcrumbs--light" items={[
            { label: "Home", href: "/" },
            { label: "Destinations", href: "/destinations" },
            { label: destination.name },
          ]} />
          <div className="destination-detail__hero-copy">
            <p className="eyebrow eyebrow--light">{formatRegionLabel(destination.region)} · {destination.country} · {categoryLabel}</p>
            <h1>{destination.name}</h1>
            <p>{destination.shortDescription}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href={`/packages?destination=${encodeURIComponent(destination.slug)}`} variant="light">
                Explore packages <span aria-hidden="true">↗</span>
              </ButtonLink>
              <ButtonLink href="/#contact" variant="outline">
                Plan a custom trip <span aria-hidden="true">↗</span>
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <div className="destination-facts-strip container-shell" aria-label={`${destination.name} planning information`}>
        <div><span>Region</span><strong>{formatRegionLabel(destination.region)}</strong></div>
        <div><span>Country</span><strong>{destination.country}</strong></div>
        <div><span>Category</span><strong>{categoryLabel}</strong></div>
        <div><span>Published packages</span><strong>{destination.packages.length}</strong></div>
      </div>

      <section className="destination-why-section catalog-section" aria-labelledby="destination-why-heading">
        <div className="container-shell">
          <div className="destination-detail__content">
            <article className="destination-detail__copy destination-editorial-copy">
              <p className="eyebrow">A closer look</p>
              <h2 id="destination-why-heading">Why travel to {destination.name} with us</h2>
              {destination.description ? destination.description.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>) : null}
            </article>
            <div className="destination-why-grid">
              {planningPoints.map((point, index) => (
                <article className="destination-why-card" key={point.title}>
                  <span aria-hidden="true">0{index + 1}</span>
                  <h3>{point.title}</h3>
                  <p>{point.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {destination.attractions.length > 0 ? (
        <section className="catalog-section pt-0" aria-labelledby="destination-attractions-heading">
          <div className="container-shell">
            <div className="catalog-section__head"><div><p className="eyebrow">Unforgettable encounters</p><h2 id="destination-attractions-heading">Signature experiences</h2><p>Experiences displayed here are subject to the confirmed route and local operating conditions.</p></div></div>
            <div className="destination-experience-grid">
              {destination.attractions.map((attraction) => <article className="destination-experience-card" key={attraction.name}><span aria-hidden="true">✦</span><h3>{attraction.name}</h3>{attraction.description ? <p>{attraction.description}</p> : null}</article>)}
            </div>
          </div>
        </section>
      ) : null}

      <section className="catalog-section pt-0" aria-labelledby="destination-packages-heading">
        <div className="container-shell">
          <div className="catalog-section__head">
            <div>
              <p className="eyebrow">Published journeys</p>
              <h2 id="destination-packages-heading">Packages for {destination.name}</h2>
            </div>
            <ButtonLink href={`/packages?destination=${encodeURIComponent(destination.slug)}`} variant="outline">
              View all packages <span aria-hidden="true">→</span>
            </ButtonLink>
          </div>
          {destination.packages.length > 0 ? (
            <PackageGrid packages={destination.packages} />
          ) : (
            <EmptyCatalogue
              description="There are no published packages associated with this destination right now. The team can still discuss a custom itinerary for your dates."
              title="No published packages yet"
            />
          )}
        </div>
      </section>

      {destination.bestTimeToVisit ? (
        <section className="destination-season-section catalog-section" aria-labelledby="destination-season-heading">
          <div className="container-shell destination-season-card">
            <div>
              <p className="eyebrow">Travel planning</p>
              <h2 id="destination-season-heading">Best time to visit {destination.name}</h2>
            </div>
            <p>{destination.bestTimeToVisit}</p>
          </div>
        </section>
      ) : null}

      {destination.images.length > 0 ? (
        <section className="catalog-section pt-0" aria-label={`${destination.name} photographs`}>
          <div className="container-shell"><div className="destination-photo-grid">{destination.images.slice(0, 4).map((image, index) => <CatalogImage alt={image.altText} className={`destination-photo-grid__image destination-photo-grid__image--${index + 1}`} key={`${image.url}-${index}`} sizes="(max-width: 640px) 100vw, 50vw" url={image.url} />)}</div></div>
        </section>
      ) : null}

      {destination.relatedDestinations.length > 0 ? (
        <section className="catalog-section pt-0" aria-labelledby="related-destinations-heading">
          <div className="container-shell">
            <div className="catalog-section__head">
              <div>
                <p className="eyebrow">Keep exploring</p>
                <h2 id="related-destinations-heading">More destinations to explore</h2>
              </div>
            </div>
            <DestinationGrid destinations={destination.relatedDestinations} />
          </div>
        </section>
      ) : null}

      <section className="destination-final-cta bg-brand text-white" aria-labelledby="destination-final-cta-heading">
        <div className="container-shell destination-final-cta__inner">
          <div>
            <p className="eyebrow eyebrow--light">Plan a custom trip</p>
            <h2 id="destination-final-cta-heading">Ready to plan a trip to {destination.name}?</h2>
            <p>Share your dates and preferences with the Sankalp Holidays team to discuss a suitable route.</p>
          </div>
          <ButtonLink href="/#contact" variant="light">Talk to the team <span aria-hidden="true">↗</span></ButtonLink>
        </div>
      </section>
    </main>
  );
}
