import mongoose, { Schema, type Model } from "mongoose";
import { isValidPaise } from "../schemas/money";
import { PACKAGE_CATEGORIES, PACKAGE_STATUSES, type PackageRecord } from "../types/package";

const MAX_DESTINATIONS = 20;
const MAX_IMAGES = 40;
const MAX_HIGHLIGHTS = 30;
const MAX_ITINERARY_DAYS = 90;
const MAX_LIST_ITEMS = 40;
const MAX_DEPARTURES = 100;

const packageImageSchema = new Schema(
  {
    url: { type: String, trim: true, maxlength: 2048 },
    storageKey: { type: String, trim: true, maxlength: 512 },
    altText: { type: String, required: true, trim: true, maxlength: 240 },
    caption: { type: String, trim: true, maxlength: 300 },
    sortOrder: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
    isCover: { type: Boolean, default: false },
  },
  { _id: false, strict: "throw" },
);

packageImageSchema.pre("validate", function validatePackageImage() {
  if (!this.url && !this.storageKey) {
    this.invalidate("url", "An image must include a URL or storage key.");
  }
});

const durationSchema = new Schema(
  {
    days: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
    nights: { type: Number, required: true, min: 0, validate: Number.isSafeInteger },
  },
  { _id: false, strict: "throw" },
);

durationSchema.pre("validate", function validateDuration() {
  if (this.nights > this.days) {
    this.invalidate("nights", "Night count cannot exceed the day count.");
  }
});

const itineraryDaySchema = new Schema(
  {
    dayNumber: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: 160 },
    description: { type: String, required: true, trim: true, minlength: 1, maxlength: 3000 },
    places: {
      type: [{ type: String, trim: true, maxlength: 120 }],
      default: [],
      validate: { validator: (items: unknown[]) => items.length <= MAX_LIST_ITEMS },
    },
    meals: {
      type: [{ type: String, trim: true, maxlength: 80 }],
      default: [],
      validate: { validator: (items: unknown[]) => items.length <= 10 },
    },
    accommodation: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false, strict: "throw" },
);

const departureDateSchema = new Schema(
  {
    startDate: { type: Date, required: true },
    endDate: { type: Date },
  },
  { _id: false, strict: "throw" },
);

departureDateSchema.pre("validate", function validateDepartureDate() {
  if (this.endDate && this.startDate && this.endDate < this.startDate) {
    this.invalidate("endDate", "End date cannot precede the start date.");
  }
});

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

const isUniqueAndOrderedItinerary = (days: PackageRecord["itinerary"]): boolean => {
  if (days.length > MAX_ITINERARY_DAYS) {
    return false;
  }

  return days.every((day, index) => index === 0 || days[index - 1].dayNumber < day.dayNumber);
};

export const packageSchema = new Schema<PackageRecord>(
  {
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 1,
      maxlength: 120,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    category: { type: String, required: true, enum: PACKAGE_CATEGORIES },
    destinationIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Destination" }],
      required: true,
      validate: [
        {
          validator: (ids: mongoose.Types.ObjectId[]) => ids.length > 0 && ids.length <= MAX_DESTINATIONS,
          message: `A package must reference between 1 and ${MAX_DESTINATIONS} destinations.`,
        },
        {
          validator: (ids: mongoose.Types.ObjectId[]) =>
            new Set(ids.map((id) => id.toHexString())).size === ids.length,
          message: "Package destination references must be unique.",
        },
      ],
    },
    summary: { type: String, trim: true, maxlength: 500 },
    description: { type: String, trim: true, maxlength: 30000 },
    duration: { type: durationSchema, required: true },
    startLocation: { type: String, trim: true, maxlength: 160 },
    endLocation: { type: String, trim: true, maxlength: 160 },
    priceFrom: {
      type: Number,
      min: 0,
      validate: {
        validator: (value: number | undefined) => value === undefined || isValidPaise(value),
        message: "Starting price must be a non-negative safe integer amount in INR paise.",
      },
    },
    currency: { type: String, enum: ["INR"], default: "INR", required: true },
    pricingNote: { type: String, trim: true, maxlength: 1000 },
    highlights: {
      type: [{ type: String, trim: true, minlength: 1, maxlength: 240 }],
      default: [],
      validate: { validator: (items: unknown[]) => items.length <= MAX_HIGHLIGHTS },
    },
    itinerary: {
      type: [itineraryDaySchema],
      default: [],
      validate: {
        validator: isUniqueAndOrderedItinerary,
        message: `Itinerary days must be unique, ordered, and no more than ${MAX_ITINERARY_DAYS}.`,
      },
    },
    inclusions: {
      type: [{ type: String, trim: true, minlength: 1, maxlength: 500 }],
      default: [],
      validate: { validator: (items: unknown[]) => items.length <= MAX_LIST_ITEMS },
    },
    exclusions: {
      type: [{ type: String, trim: true, minlength: 1, maxlength: 500 }],
      default: [],
      validate: { validator: (items: unknown[]) => items.length <= MAX_LIST_ITEMS },
    },
    transportation: { type: String, trim: true, maxlength: 2000 },
    accommodation: { type: String, trim: true, maxlength: 2000 },
    departureDates: {
      type: [departureDateSchema],
      default: [],
      validate: { validator: (items: unknown[]) => items.length <= MAX_DEPARTURES },
    },
    images: {
      type: [packageImageSchema],
      default: [],
      validate: [
        { validator: (items: unknown[]) => items.length <= MAX_IMAGES },
        {
          validator: (items: PackageRecord["images"]) => items.filter((image) => image.isCover).length <= 1,
          message: "A package can have at most one cover image.",
        },
      ],
    },
    featured: { type: Boolean, default: false },
    status: { type: String, required: true, enum: PACKAGE_STATUSES, default: "draft" },
    seo: { type: seoSchema },
    createdBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
    updatedBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
  },
  {
    collection: "packages",
    timestamps: true,
    strict: "throw",
    autoCreate: false,
    autoIndex: false,
    minimize: false,
  },
);

packageSchema.index({ slug: 1 }, { unique: true, name: "packages_slug_unique" });
packageSchema.index(
  { status: 1, featured: -1, updatedAt: -1 },
  { name: "packages_status_featured_updated_at" },
);
packageSchema.index({ status: 1, updatedAt: -1 }, { name: "packages_status_updated_at" });
packageSchema.index(
  { category: 1, status: 1, priceFrom: 1 },
  { name: "packages_category_status_price" },
);
packageSchema.index(
  { destinationIds: 1, status: 1 },
  { name: "packages_destinations_status" },
);

export const PackageModel: Model<PackageRecord> =
  (mongoose.models.Package as Model<PackageRecord> | undefined) ??
  mongoose.model<PackageRecord>("Package", packageSchema, "packages");
