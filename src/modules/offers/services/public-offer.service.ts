import { connectToDatabase } from "../../../lib/db/mongoose";
import { PackageModel } from "../../packages/models/package.model";
import { OfferModel } from "../models/offer.model";

export async function listPublicOffers(limit = 6) {
  await connectToDatabase();
  const now = new Date();
  const records = await OfferModel.find({ status: "published", validFrom: { $lte: now }, validUntil: { $gte: now } })
    .select("title slug description image packageIds validFrom validUntil")
    .sort({ validFrom: 1, _id: 1 }).limit(limit).lean().exec();
  const packageIds = [...new Set(records.flatMap((record) => record.packageIds.map((id) => id.toHexString())))];
  const packages = packageIds.length ? await PackageModel.find({ _id: { $in: packageIds }, status: "published" }).select("title").lean().exec() : [];
  const packageTitles = new Map(packages.map((item) => [item._id.toHexString(), item.title]));
  return records.map((record) => ({
    id: record._id.toHexString(), title: record.title, slug: record.slug, description: record.description,
    ...(record.image?.url ? { image: { url: record.image.url, altText: record.image.altText ?? record.title } } : {}),
    packageTitles: record.packageIds.flatMap((id) => packageTitles.has(id.toHexString()) ? [packageTitles.get(id.toHexString()) as string] : []),
    validFrom: record.validFrom.toISOString(), validUntil: record.validUntil.toISOString(),
  }));
}
