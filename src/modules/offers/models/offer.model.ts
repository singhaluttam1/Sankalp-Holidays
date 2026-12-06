import mongoose, { Schema, type Model, type Types } from "mongoose";

export const OFFER_STATUSES = ["draft", "published", "archived"] as const;
export type OfferStatus = (typeof OFFER_STATUSES)[number];
export type OfferRecord = {
  title: string;
  slug: string;
  description: string;
  image?: { url?: string; storageKey?: string; altText: string };
  packageIds: Types.ObjectId[];
  validFrom: Date;
  validUntil: Date;
  status: OfferStatus;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export const offerSchema = new Schema<OfferRecord>({
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 180 },
  slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 120, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  description: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
  image: { url: { type: String, trim: true, maxlength: 2048 }, storageKey: { type: String, trim: true, maxlength: 512 }, altText: { type: String, trim: true, maxlength: 240 } },
  packageIds: { type: [{ type: Schema.Types.ObjectId, ref: "Package" }], default: [], validate: (ids: Types.ObjectId[]) => new Set(ids.map(String)).size === ids.length },
  validFrom: { type: Date, required: true },
  validUntil: { type: Date, required: true },
  status: { type: String, enum: OFFER_STATUSES, required: true, default: "draft" },
  createdBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
  updatedBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
}, { collection: "offers", timestamps: true, strict: "throw", autoCreate: false, autoIndex: false, minimize: false });

offerSchema.pre("validate", function validateOfferDates() {
  if (this.validFrom && this.validUntil && this.validUntil < this.validFrom) this.invalidate("validUntil", "Offer end date cannot precede its start date.");
});
offerSchema.index({ slug: 1 }, { unique: true, name: "offers_slug_unique" });
offerSchema.index({ status: 1, validFrom: 1, validUntil: 1 }, { name: "offers_status_validity" });

export const OfferModel: Model<OfferRecord> =
  (mongoose.models.Offer as Model<OfferRecord> | undefined) ??
  mongoose.model<OfferRecord>("Offer", offerSchema, "offers");
