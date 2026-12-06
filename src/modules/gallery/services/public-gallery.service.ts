import { connectToDatabase } from "../../../lib/db/mongoose";
import { GalleryItemModel } from "../models/gallery-item.model";

export async function listPublicGalleryItems(limit = 12) {
  await connectToDatabase();
  const records = await GalleryItemModel.find({ isPublished: true, assetUrl: { $exists: true, $ne: "" } })
    .select("assetUrl altText caption category sortOrder").sort({ sortOrder: 1, createdAt: -1, _id: 1 }).limit(limit).lean().exec();
  return records.flatMap((record) => record.assetUrl ? [{
    id: record._id.toHexString(), image: { url: record.assetUrl, altText: record.altText },
    ...(record.caption ? { caption: record.caption } : {}), ...(record.category ? { category: record.category } : {}), sortOrder: record.sortOrder,
  }] : []);
}
