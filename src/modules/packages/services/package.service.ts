import {
  findPublicPackageBySlug,
  listPublicPackageSummariesForDestination,
  listPublicRelatedPackagesForDestinations,
  listPublicPackages,
  type PublicPackageAggregate,
} from "../repositories/package.repository";
import type { PackagePublic, PackagePublicSummary } from "../types/package";
import type { PublicPackageListQuery } from "../schemas/public-query";
import { toPublicImageReference } from "../../../lib/media/public-image";

function toDestinationSummary(destination: PublicPackageAggregate["destinations"][number]) {
  return {
    id: destination._id.toString(),
    name: destination.name,
    slug: destination.slug,
    category: destination.category,
    region: destination.region,
    country: destination.country,
    shortDescription: destination.shortDescription,
    images: destination.images.map(toPublicImageReference),
  };
}

export function toPublicPackageSummary(record: PublicPackageAggregate): PackagePublicSummary {
  return {
    id: record._id.toString(),
    title: record.title,
    slug: record.slug,
    category: record.category,
    ...(record.summary ? { summary: record.summary } : {}),
    duration: record.duration,
    ...(record.startLocation ? { startLocation: record.startLocation } : {}),
    ...(record.endLocation ? { endLocation: record.endLocation } : {}),
    ...(record.priceFrom !== undefined ? { priceFrom: record.priceFrom } : {}),
    currency: "INR",
    ...(record.pricingNote ? { pricingNote: record.pricingNote } : {}),
    images: record.images.map((image) => ({
      ...toPublicImageReference(image),
      isCover: image.isCover,
    })),
    featured: record.featured,
    destinations: record.destinations.map(toDestinationSummary),
  };
}

export async function listPublishedPackages(filters: PublicPackageListQuery) {
  const { items, total } = await listPublicPackages(filters);
  return {
    data: items.map(toPublicPackageSummary),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
}

export async function listPublicPackageSummariesForDestinationId(
  destinationId: unknown,
  limit = 8,
): Promise<PackagePublicSummary[]> {
  const records = await listPublicPackageSummariesForDestination(destinationId, limit);
  return records.map(toPublicPackageSummary);
}

export async function getPublishedPackageBySlug(slug: string): Promise<PackagePublic | null> {
  const record = await findPublicPackageBySlug(slug);
  if (!record) {
    return null;
  }

  const relatedPackages = await listPublicRelatedPackagesForDestinations(
    record.destinations.map((destination) => destination._id),
    record.slug,
  );

  return {
    ...toPublicPackageSummary(record),
    ...(record.description ? { description: record.description } : {}),
    highlights: record.highlights,
    itinerary: record.itinerary,
    inclusions: record.inclusions,
    exclusions: record.exclusions,
    ...(record.transportation ? { transportation: record.transportation } : {}),
    ...(record.accommodation ? { accommodation: record.accommodation } : {}),
    departureDates: record.departureDates,
    ...(record.seo ? { seo: record.seo } : {}),
    relatedPackages: relatedPackages.map(toPublicPackageSummary),
  };
}
