import type { PipelineStage, Types } from "mongoose";
import { connectToDatabase } from "../../../lib/db/mongoose";
import { parseObjectId, parseObjectIds } from "../../../lib/validation/object-id";
import { findPublishedDestinationIdBySlug } from "../../destinations/repositories/destination.repository";
import type { DestinationCategory, DestinationRecord } from "../../destinations/types/destination";
import type { PublicPackageListQuery } from "../schemas/public-query";
import { PackageModel } from "../models/package.model";
import type { PackageRecord, PackageSort } from "../types/package";

const DESTINATIONS_COLLECTION = "destinations";

export async function countPackagesForAdminDashboard(): Promise<number> {
  await connectToDatabase();
  return PackageModel.countDocuments({}).exec();
}

export type PublicPackageAggregate = PackageRecord & {
  _id: Types.ObjectId;
  destinations: Array<{
    _id: Types.ObjectId;
    name: string;
    slug: string;
    category: DestinationCategory;
    region: string;
    country: string;
    shortDescription: string;
    images: DestinationRecord["images"];
  }>;
};

export type PublicPackageMatch = {
  category?: PackageRecord["category"];
  destinationId?: Types.ObjectId;
  minPricePaise?: number;
  maxPricePaise?: number;
};

export function buildPublicPackageMatch(filters: PublicPackageMatch): Record<string, unknown> {
  return {
    status: "published",
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.destinationId ? { destinationIds: filters.destinationId } : {}),
    ...(filters.minPricePaise !== undefined || filters.maxPricePaise !== undefined
      ? {
          priceFrom: {
            ...(filters.minPricePaise !== undefined ? { $gte: filters.minPricePaise } : {}),
            ...(filters.maxPricePaise !== undefined ? { $lte: filters.maxPricePaise } : {}),
          },
        }
      : {}),
  };
}

function publicDestinationLookupStage(): PipelineStage.Lookup {
  return {
    $lookup: {
      from: DESTINATIONS_COLLECTION,
      let: { packageDestinationIds: { $ifNull: ["$destinationIds", []] } },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$status", "published"] },
                { $in: ["$_id", "$$packageDestinationIds"] },
              ],
            },
          },
        },
        {
          $project: {
            _id: 1,
            name: 1,
            slug: 1,
            category: 1,
            region: 1,
            country: 1,
            shortDescription: 1,
            images: 1,
          },
        },
        { $sort: { name: 1, _id: 1 } },
      ],
      as: "destinations",
    },
  };
}

export function buildPublicPackageBasePipeline(match: Record<string, unknown>): PipelineStage[] {
  return [
    { $match: match },
    publicDestinationLookupStage(),
    { $match: { "destinations.0": { $exists: true } } },
  ];
}

const PACKAGE_PUBLIC_SUMMARY_PROJECTION = {
  _id: 1,
  title: 1,
  slug: 1,
  category: 1,
  summary: 1,
  duration: 1,
  startLocation: 1,
  endLocation: 1,
  priceFrom: 1,
  currency: 1,
  pricingNote: 1,
  images: 1,
  featured: 1,
  destinations: 1,
};

const PACKAGE_PUBLIC_DETAIL_PROJECTION = {
  ...PACKAGE_PUBLIC_SUMMARY_PROJECTION,
  destinationIds: 1,
  description: 1,
  highlights: 1,
  itinerary: 1,
  inclusions: 1,
  exclusions: 1,
  transportation: 1,
  accommodation: 1,
  departureDates: 1,
  seo: 1,
};

function packageSortStages(sort: PackageSort): PipelineStage.FacetPipelineStage[] {
  switch (sort) {
    case "newest":
      return [{ $sort: { updatedAt: -1, _id: 1 } }];
    case "price_asc":
      return [
        { $addFields: { _publicPriceSort: { $ifNull: ["$priceFrom", Number.MAX_SAFE_INTEGER] } } },
        { $sort: { _publicPriceSort: 1, _id: 1 } },
      ];
    case "price_desc":
      return [
        { $addFields: { _publicPriceSort: { $ifNull: ["$priceFrom", 0] } } },
        { $sort: { _publicPriceSort: -1, _id: 1 } },
      ];
    case "featured":
    default:
      return [{ $sort: { featured: -1, updatedAt: -1, _id: 1 } }];
  }
}

export function buildPublicPackageListPipeline(
  filters: PublicPackageListQuery,
  destinationId?: Types.ObjectId,
): PipelineStage[] {
  const base = buildPublicPackageBasePipeline(
    buildPublicPackageMatch({
      category: filters.category,
      destinationId,
      minPricePaise: filters.minPricePaise,
      maxPricePaise: filters.maxPricePaise,
    }),
  );
  const pageStages = packageSortStages(filters.sort);
  const projection = PACKAGE_PUBLIC_SUMMARY_PROJECTION;

  return [
    ...base,
    {
      $facet: {
        data: [
          ...pageStages,
          { $skip: (filters.page - 1) * filters.limit },
          { $limit: filters.limit },
          { $project: projection },
        ],
        metadata: [{ $count: "total" }],
      },
    },
  ];
}

export function buildPublicPackageDetailPipeline(slug: string): PipelineStage[] {
  return [
    ...buildPublicPackageBasePipeline({ slug, status: "published" }),
    { $limit: 1 },
    { $project: PACKAGE_PUBLIC_DETAIL_PROJECTION },
  ];
}

export async function listPublicPackages(
  filters: PublicPackageListQuery,
): Promise<{ items: PublicPackageAggregate[]; total: number }> {
  await connectToDatabase();
  let destinationId: Types.ObjectId | undefined;

  if (filters.destinationSlug) {
    const publishedDestinationId = await findPublishedDestinationIdBySlug(filters.destinationSlug);
    destinationId = publishedDestinationId ? parseObjectId(publishedDestinationId) ?? undefined : undefined;
    if (!destinationId) {
      return { items: [], total: 0 };
    }
  }

  const [result] = await PackageModel.aggregate<{
    data: PublicPackageAggregate[];
    metadata: Array<{ total: number }>;
  }>(buildPublicPackageListPipeline(filters, destinationId));

  return {
    items: result?.data ?? [],
    total: result?.metadata[0]?.total ?? 0,
  };
}

export async function findPublicPackageBySlug(
  slug: string,
): Promise<PublicPackageAggregate | null> {
  await connectToDatabase();
  const [record] = await PackageModel.aggregate<PublicPackageAggregate>(
    buildPublicPackageDetailPipeline(slug),
  );
  return record ?? null;
}

export async function listPublicPackageSummariesForDestination(
  destinationIdValue: unknown,
  limit = 8,
): Promise<PublicPackageAggregate[]> {
  const destinationId = parseObjectId(destinationIdValue);
  if (!destinationId) {
    return [];
  }

  await connectToDatabase();
  const pipeline: PipelineStage[] = [
    ...buildPublicPackageBasePipeline({
      status: "published",
      destinationIds: destinationId,
    }),
    ...packageSortStages("featured"),
    { $limit: Math.min(Math.max(limit, 1), 20) },
    { $project: PACKAGE_PUBLIC_SUMMARY_PROJECTION },
  ];

  return PackageModel.aggregate<PublicPackageAggregate>(pipeline);
}

export async function listPublicRelatedPackagesForDestinations(
  destinationIdValues: readonly unknown[],
  excludedSlug: string,
  limit = 4,
): Promise<PublicPackageAggregate[]> {
  const destinationIds = parseObjectIds(destinationIdValues);
  if (destinationIds.length === 0) {
    return [];
  }

  await connectToDatabase();
  const pipeline: PipelineStage[] = [
    ...buildPublicPackageBasePipeline({
      status: "published",
      slug: { $ne: excludedSlug },
      destinationIds: { $in: destinationIds },
    }),
    ...packageSortStages("featured"),
    { $limit: Math.min(Math.max(limit, 1), 20) },
    { $project: PACKAGE_PUBLIC_SUMMARY_PROJECTION },
  ];

  return PackageModel.aggregate<PublicPackageAggregate>(pipeline);
}
