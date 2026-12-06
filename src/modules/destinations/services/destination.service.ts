import { findPublishedDestinationsByIds, findPublicDestinationBySlug, listPublicDestinations } from "../repositories/destination.repository";
import type { DestinationPublic, DestinationPublicSummary } from "../types/destination";
import type { PublicDestinationListQuery } from "../schemas/public-query";
import { parseObjectIds } from "../../../lib/validation/object-id";
import { toPublicImageReference } from "../../../lib/media/public-image";
import { listPublicPackageSummariesForDestinationId } from "../../packages/services/package.service";

function toPublicSummary(record: {
  _id: { toString(): string };
  name: string;
  slug: string;
  category: DestinationPublicSummary["category"];
  region: string;
  country: string;
  shortDescription: string;
  images: DestinationPublicSummary["images"];
}): DestinationPublicSummary {
  return {
    id: record._id.toString(),
    name: record.name,
    slug: record.slug,
    category: record.category,
    region: record.region,
    country: record.country,
    shortDescription: record.shortDescription,
    images: record.images.map(toPublicImageReference),
  };
}

export async function listPublishedDestinations(filters: PublicDestinationListQuery) {
  const { items, total } = await listPublicDestinations(filters);
  return {
    data: items.map(toPublicSummary),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getPublishedDestinationBySlug(slug: string): Promise<
  | (DestinationPublic & {
      relatedDestinations: DestinationPublicSummary[];
      packages: Awaited<ReturnType<typeof listPublicPackageSummariesForDestinationId>>;
    })
  | null
> {
  const record = await findPublicDestinationBySlug(slug);
  if (!record) {
    return null;
  }

  const validRelatedIds = parseObjectIds(record.relatedDestinationIds);
  const [relatedDestinations, packages] = await Promise.all([
    findPublishedDestinationsByIds(validRelatedIds),
    listPublicPackageSummariesForDestinationId(record._id, 8),
  ]);

  const destination: DestinationPublic = {
    ...toPublicSummary(record),
    ...(record.description ? { description: record.description } : {}),
    attractions: record.attractions.map((attraction) => ({
      name: attraction.name,
      ...(attraction.description ? { description: attraction.description } : {}),
      ...(attraction.image
        ? { image: toPublicImageReference(attraction.image) }
        : {}),
    })),
    ...(record.bestTimeToVisit ? { bestTimeToVisit: record.bestTimeToVisit } : {}),
    ...(record.seo ? { seo: record.seo } : {}),
  };

  return {
    ...destination,
    relatedDestinations: relatedDestinations.map(toPublicSummary),
    packages,
  };
}
