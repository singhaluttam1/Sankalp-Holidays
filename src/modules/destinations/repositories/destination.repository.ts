import { connectToDatabase } from "../../../lib/db/mongoose";
import { parseObjectIds } from "../../../lib/validation/object-id";
import { DestinationModel } from "../models/destination.model";
import type { DestinationRecord } from "../types/destination";
import type { PublicDestinationListQuery } from "../schemas/public-query";

export type DestinationRecordWithId = DestinationRecord & {
  _id: import("mongoose").Types.ObjectId;
};

export const DESTINATION_PUBLIC_SUMMARY_SELECT =
  "name slug category region country shortDescription images";

export const DESTINATION_PUBLIC_DETAIL_SELECT =
  "name slug category region country shortDescription description attractions bestTimeToVisit images relatedDestinationIds seo";

export async function countDestinationsForAdminDashboard(): Promise<number> {
  await connectToDatabase();
  return DestinationModel.countDocuments({}).exec();
}

export function buildPublicDestinationFilter(
  filters: Pick<PublicDestinationListQuery, "category" | "region"> = {},
): Partial<DestinationRecord> {
  return {
    status: "published" as const,
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.region ? { region: filters.region } : {}),
  };
}

export async function listPublicDestinations(
  filters: PublicDestinationListQuery,
): Promise<{ items: DestinationRecordWithId[]; total: number }> {
  await connectToDatabase();
  const match = buildPublicDestinationFilter(filters);
  const [items, total] = await Promise.all([
    DestinationModel.find(match)
      .select(DESTINATION_PUBLIC_SUMMARY_SELECT)
      .sort({ updatedAt: -1, _id: 1 })
      .skip((filters.page - 1) * filters.limit)
      .limit(filters.limit)
      .lean<DestinationRecordWithId[]>(),
    DestinationModel.countDocuments(match),
  ]);

  return { items, total };
}

export async function findPublicDestinationBySlug(
  slug: string,
): Promise<DestinationRecordWithId | null> {
  await connectToDatabase();
  return DestinationModel.findOne({ slug, status: "published" })
    .select(DESTINATION_PUBLIC_DETAIL_SELECT)
    .lean<DestinationRecordWithId>()
    .exec();
}

export async function findPublishedDestinationIdBySlug(
  slug: string,
): Promise<import("mongoose").Types.ObjectId | null> {
  await connectToDatabase();
  const destination = await DestinationModel.findOne({ slug, status: "published" })
    .select("_id")
    .lean<{ _id: import("mongoose").Types.ObjectId }>()
    .exec();

  return destination?._id ?? null;
}

export async function findPublishedDestinationsByIds(
  values: readonly unknown[],
): Promise<DestinationRecordWithId[]> {
  const ids = parseObjectIds(values);
  if (ids.length === 0) {
    return [];
  }

  await connectToDatabase();
  return DestinationModel.find({ _id: { $in: ids }, status: "published" })
    .select(DESTINATION_PUBLIC_SUMMARY_SELECT)
    .sort({ name: 1, _id: 1 })
    .lean<DestinationRecordWithId[]>()
    .exec();
}
