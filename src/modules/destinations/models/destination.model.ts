import mongoose, { Schema, type Model } from "mongoose";
import {
  DESTINATION_CATEGORIES,
  DESTINATION_STATUSES,
  type DestinationRecord,
} from "../types/destination";

const MAX_IMAGES = 40;
const MAX_ATTRACTIONS = 40;
const MAX_RELATED_DESTINATIONS = 40;

const imageReferenceSchema = new Schema(
  {
    url: { type: String, trim: true, maxlength: 2048 },
    storageKey: { type: String, trim: true, maxlength: 512 },
    altText: { type: String, required: true, trim: true, maxlength: 240 },
    caption: { type: String, trim: true, maxlength: 300 },
    sortOrder: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
  },
  { _id: false, strict: "throw" },
);

imageReferenceSchema.pre("validate", function validateImageReference() {
  if (!this.url && !this.storageKey) {
    this.invalidate("url", "An image must include a URL or storage key.");
  }
});

const attractionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000 },
    image: { type: imageReferenceSchema },
  },
  { _id: false, strict: "throw" },
);

const seoSchema = new Schema(
  {
    title: { type: String, trim: true, maxlength: 70 },
    description: { type: String, trim: true, maxlength: 180 },
    canonicalPath: {
      type: String,
      trim: true,
      maxlength: 512,
      validate: {
        validator: (value: string | undefined) => value === undefined || value.startsWith("/"),
        message: "Canonical path must be a site-relative path.",
      },
    },
    indexable: { type: Boolean, default: true },
  },
  { _id: false, strict: "throw" },
);

export const destinationSchema = new Schema<DestinationRecord>(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 160 },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 1,
      maxlength: 120,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    category: { type: String, required: true, enum: DESTINATION_CATEGORIES },
    region: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 50,
      match: /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/,
    },
    country: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
    shortDescription: { type: String, required: true, trim: true, minlength: 1, maxlength: 280 },
    description: { type: String, trim: true, maxlength: 20000 },
    attractions: {
      type: [attractionSchema],
      default: [],
      validate: {
        validator: (items: unknown[]) => items.length <= MAX_ATTRACTIONS,
        message: `A destination can have at most ${MAX_ATTRACTIONS} attractions.`,
      },
    },
    bestTimeToVisit: { type: String, trim: true, maxlength: 300 },
    images: {
      type: [imageReferenceSchema],
      default: [],
      validate: {
        validator: (items: unknown[]) => items.length <= MAX_IMAGES,
        message: `A destination can have at most ${MAX_IMAGES} images.`,
      },
    },
    relatedDestinationIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Destination" }],
      default: [],
      validate: {
        validator: (ids: mongoose.Types.ObjectId[]) =>
          ids.length <= MAX_RELATED_DESTINATIONS &&
          new Set(ids.map((id) => id.toHexString())).size === ids.length,
        message: "Related destinations must be unique and within the allowed limit.",
      },
    },
    seo: { type: seoSchema },
    status: { type: String, required: true, enum: DESTINATION_STATUSES, default: "draft" },
    createdBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
    updatedBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
  },
  {
    collection: "destinations",
    timestamps: true,
    strict: "throw",
    autoCreate: false,
    autoIndex: false,
    minimize: false,
  },
);

destinationSchema.index({ slug: 1 }, { unique: true, name: "destinations_slug_unique" });
destinationSchema.index(
  { category: 1, region: 1, status: 1 },
  { name: "destinations_category_region_status" },
);
destinationSchema.index(
  { status: 1, updatedAt: -1 },
  { name: "destinations_status_updated_at" },
);

export const DestinationModel: Model<DestinationRecord> =
  (mongoose.models.Destination as Model<DestinationRecord> | undefined) ??
  mongoose.model<DestinationRecord>("Destination", destinationSchema, "destinations");
