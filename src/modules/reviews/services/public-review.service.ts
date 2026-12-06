import { Types } from "mongoose";
import { connectToDatabase } from "../../../lib/db/mongoose";
import { parseObjectId } from "../../../lib/validation/object-id";
import { PackageModel } from "../../packages/models/package.model";
import { ReviewModel, type ReviewRecord } from "../models/review.model";

function optionalText(value: unknown, field: string, max: number): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") throw new RangeError(`${field} must be text.`);
  const result = value.trim();
  if (result.length > max) throw new RangeError(`${field} is too long.`);
  return result || undefined;
}

export async function createPublicReview(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new RangeError("Request body must be a JSON object.");
  const input = payload as Record<string, unknown>;
  const customerName = optionalText(input.customerName, "Customer name", 120);
  const contactEmail = optionalText(input.contactEmail, "Email", 254)?.toLowerCase();
  const contactPhone = optionalText(input.contactPhone, "Phone", 32)?.replace(/[\s().-]/g, "");
  const packageId = parseObjectId(input.packageId);
  const reviewText = optionalText(input.reviewText, "Review text", 5000);
  if (!customerName) throw new RangeError("Customer name is required.");
  if (!packageId) throw new RangeError("Choose a valid package.");
  if (!reviewText) throw new RangeError("Review text is required.");
  if (!contactEmail && !contactPhone) throw new RangeError("Provide an email address or phone number for private follow-up.");
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) throw new RangeError("Enter a valid email address.");
  if (contactPhone && !/^\+?[0-9]{7,15}$/.test(contactPhone)) throw new RangeError("Enter a valid phone number.");
  const rating = input.rating;
  if (typeof rating !== "number" || !Number.isSafeInteger(rating) || rating < 1 || rating > 5) throw new RangeError("Rating must be a whole number from 1 to 5.");
  let travelDate: Date | undefined;
  if (input.travelDate) {
    if (typeof input.travelDate !== "string" || Number.isNaN(new Date(input.travelDate).getTime())) throw new RangeError("Travel date must be valid.");
    travelDate = new Date(input.travelDate);
  }
  await connectToDatabase();
  const packageRecord = await PackageModel.findOne({ _id: packageId, status: "published" }).select("title").lean().exec();
  if (!packageRecord) throw new RangeError("That package is not currently available for a review.");
  const review = await ReviewModel.create({
    customerName, ...(contactEmail ? { contactEmail } : {}), ...(contactPhone ? { contactPhone } : {}),
    packageId: new Types.ObjectId(packageId), packageTitleSnapshot: packageRecord.title, ...(travelDate ? { travelDate } : {}),
    rating, reviewText, moderationStatus: "pending", isVerifiedTraveller: false, featured: false, moderationNotes: [], verificationHistory: [],
  });
  return { id: review._id.toHexString(), moderationStatus: review.moderationStatus };
}

type PublicReviewRecord = Pick<ReviewRecord, "customerName" | "packageId" | "packageTitleSnapshot" | "travelDate" | "rating" | "reviewText" | "isVerifiedTraveller" | "featured" | "createdAt"> & { _id: Types.ObjectId };

function publicReview(record: PublicReviewRecord) {
  return {
    id: record._id.toHexString(), customerName: record.customerName,
    packageId: record.packageId instanceof Types.ObjectId ? record.packageId.toHexString() : String(record.packageId),
    packageTitle: record.packageTitleSnapshot, rating: record.rating, reviewText: record.reviewText,
    ...(record.travelDate ? { travelDate: record.travelDate.toISOString() } : {}), verifiedTraveller: record.isVerifiedTraveller,
    featured: record.featured, ...(record.createdAt ? { createdAt: record.createdAt.toISOString() } : {}),
  };
}

export async function listPublicPackageReviews(packageIdValue: string, options: { page: number; limit: number }) {
  const packageId = parseObjectId(packageIdValue);
  if (!packageId) throw new RangeError("Package id is invalid.");
  await connectToDatabase();
  const packageRecord = await PackageModel.findOne({ _id: packageId, status: "published" }).select("_id").lean().exec();
  if (!packageRecord) return null;
  const filter = { packageId, moderationStatus: "approved" as const };
  const [records, total] = await Promise.all([
    ReviewModel.find(filter).select("customerName packageId packageTitleSnapshot travelDate rating reviewText isVerifiedTraveller featured createdAt")
      .sort({ featured: -1, createdAt: -1, _id: -1 }).skip((options.page - 1) * options.limit).limit(options.limit).lean().exec(),
    ReviewModel.countDocuments(filter).exec(),
  ]);
  return { items: records.map((record) => publicReview(record as unknown as PublicReviewRecord)), total };
}

export async function listPublicTestimonials(options: { page: number; limit: number }) {
  await connectToDatabase();
  const filter = { moderationStatus: "approved" as const };
  const [records, total] = await Promise.all([
    ReviewModel.find(filter).select("customerName packageId packageTitleSnapshot travelDate rating reviewText isVerifiedTraveller featured createdAt")
      .sort({ featured: -1, createdAt: -1, _id: -1 }).skip((options.page - 1) * options.limit).limit(options.limit).lean().exec(),
    ReviewModel.countDocuments(filter).exec(),
  ]);
  return { items: records.map((record) => publicReview(record as unknown as PublicReviewRecord)), total };
}
