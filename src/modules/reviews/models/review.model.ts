import mongoose, { Schema, type Model, type Types } from "mongoose";

export const REVIEW_MODERATION_STATUSES = ["pending", "approved", "rejected", "hidden"] as const;
export type ReviewModerationStatus = (typeof REVIEW_MODERATION_STATUSES)[number];
export type ReviewRecord = {
  customerName: string;
  contactEmail?: string;
  contactPhone?: string;
  packageId: Types.ObjectId;
  packageTitleSnapshot: string;
  travelDate?: Date;
  rating: number;
  reviewText: string;
  customerPhoto?: { url?: string; storageKey?: string; altText: string };
  moderationStatus: ReviewModerationStatus;
  moderationNotes: string[];
  isVerifiedTraveller: boolean;
  verifiedBy?: Types.ObjectId;
  verifiedAt?: Date;
  verificationHistory: Array<{ verified: boolean; actorId: Types.ObjectId; createdAt: Date }>;
  featured: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

const verificationChangeSchema = new Schema({
  verified: { type: Boolean, required: true },
  actorId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true },
  createdAt: { type: Date, required: true, default: Date.now },
}, { _id: false, strict: "throw" });

export const reviewSchema = new Schema<ReviewRecord>({
  customerName: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
  contactEmail: { type: String, trim: true, lowercase: true, maxlength: 254, select: false },
  contactPhone: { type: String, trim: true, maxlength: 32, select: false },
  packageId: { type: Schema.Types.ObjectId, ref: "Package", required: true },
  packageTitleSnapshot: { type: String, required: true, trim: true, maxlength: 180 },
  travelDate: { type: Date },
  rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isSafeInteger },
  reviewText: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
  customerPhoto: { url: { type: String, trim: true, maxlength: 2048 }, storageKey: { type: String, trim: true, maxlength: 512 }, altText: { type: String, trim: true, maxlength: 240 } },
  moderationStatus: { type: String, enum: REVIEW_MODERATION_STATUSES, required: true, default: "pending" },
  moderationNotes: { type: [{ type: String, trim: true, maxlength: 2000 }], default: [], select: false },
  isVerifiedTraveller: { type: Boolean, required: true, default: false },
  verifiedBy: { type: Schema.Types.ObjectId, ref: "AdminUser" },
  verifiedAt: { type: Date },
  verificationHistory: { type: [verificationChangeSchema], default: [], select: false },
  featured: { type: Boolean, required: true, default: false },
}, {
  collection: "reviews", timestamps: true, strict: "throw", autoCreate: false, autoIndex: false, minimize: false,
});

reviewSchema.index({ packageId: 1, moderationStatus: 1, createdAt: -1 }, { name: "reviews_package_status_created_at" });
reviewSchema.index({ moderationStatus: 1, createdAt: -1 }, { name: "reviews_status_created_at" });
reviewSchema.index({ featured: 1, moderationStatus: 1 }, { name: "reviews_featured_status" });

export const ReviewModel: Model<ReviewRecord> =
  (mongoose.models.Review as Model<ReviewRecord> | undefined) ??
  mongoose.model<ReviewRecord>("Review", reviewSchema, "reviews");
