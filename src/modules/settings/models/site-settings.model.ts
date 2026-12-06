import mongoose, { Schema, type Model, type Types } from "mongoose";

export type SiteSettingsRecord = {
  key: "primary";
  companyName?: string;
  logo?: { url?: string; storageKey?: string; altText?: string };
  description?: string;
  phones: string[];
  emails: string[];
  officeAddress?: string;
  socialLinks: Array<{ platform: string; url: string }>;
  footerContent?: string;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export const siteSettingsSchema = new Schema<SiteSettingsRecord>({
  key: { type: String, required: true, enum: ["primary"], default: "primary" },
  companyName: { type: String, trim: true, maxlength: 160 },
  logo: { url: { type: String, trim: true, maxlength: 2048 }, storageKey: { type: String, trim: true, maxlength: 512 }, altText: { type: String, trim: true, maxlength: 240 } },
  description: { type: String, trim: true, maxlength: 2000 },
  phones: { type: [{ type: String, trim: true, maxlength: 32 }], default: [], validate: (items: string[]) => items.length <= 10 },
  emails: { type: [{ type: String, trim: true, lowercase: true, maxlength: 254 }], default: [], validate: (items: string[]) => items.length <= 10 },
  officeAddress: { type: String, trim: true, maxlength: 1000 },
  socialLinks: { type: [{ platform: { type: String, trim: true, maxlength: 50 }, url: { type: String, trim: true, maxlength: 2048 } }], default: [], validate: (items: unknown[]) => items.length <= 20 },
  footerContent: { type: String, trim: true, maxlength: 2000 },
  updatedBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
}, { collection: "site_settings", timestamps: true, strict: "throw", autoCreate: false, autoIndex: false, minimize: false });

siteSettingsSchema.index({ key: 1 }, { unique: true, name: "site_settings_key_unique" });

export const SiteSettingsModel: Model<SiteSettingsRecord> =
  (mongoose.models.SiteSettings as Model<SiteSettingsRecord> | undefined) ??
  mongoose.model<SiteSettingsRecord>("SiteSettings", siteSettingsSchema, "site_settings");
