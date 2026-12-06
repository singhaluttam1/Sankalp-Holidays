import mongoose, { Schema, type Model, type Types } from "mongoose";

export type GalleryItemRecord = {
  assetUrl?: string;
  storageKey?: string;
  altText: string;
  caption?: string;
  category?: string;
  packageId?: Types.ObjectId;
  destinationId?: Types.ObjectId;
  sortOrder: number;
  isPublished: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export const galleryItemSchema = new Schema<GalleryItemRecord>({
  assetUrl: { type: String, trim: true, maxlength: 2048 },
  storageKey: { type: String, trim: true, maxlength: 512 },
  altText: { type: String, required: true, trim: true, minlength: 1, maxlength: 240 },
  caption: { type: String, trim: true, maxlength: 500 },
  category: { type: String, trim: true, lowercase: true, maxlength: 80 },
  packageId: { type: Schema.Types.ObjectId, ref: "Package" },
  destinationId: { type: Schema.Types.ObjectId, ref: "Destination" },
  sortOrder: { type: Number, required: true, min: 0, validate: Number.isSafeInteger, default: 0 },
  isPublished: { type: Boolean, required: true, default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
  updatedBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
}, { collection: "gallery_items", timestamps: true, strict: "throw", autoCreate: false, autoIndex: false, minimize: false });

galleryItemSchema.pre("validate", function requireAssetReference() {
  if (!this.assetUrl && !this.storageKey) this.invalidate("assetUrl", "Provide an asset URL or storage key.");
});
galleryItemSchema.index({ isPublished: 1, category: 1, sortOrder: 1 }, { name: "gallery_public_category_order" });

export const GalleryItemModel: Model<GalleryItemRecord> =
  (mongoose.models.GalleryItem as Model<GalleryItemRecord> | undefined) ??
  mongoose.model<GalleryItemRecord>("GalleryItem", galleryItemSchema, "gallery_items");
