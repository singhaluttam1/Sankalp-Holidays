import mongoose, { Schema, type Model, type Types } from "mongoose";
import type { SeoMetadata } from "../../destinations/types/destination";

export const BLOG_STATUSES = ["draft", "published", "archived"] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];
export type BlogPostRecord = {
  title: string;
  slug: string;
  excerpt?: string;
  body: string;
  category?: string;
  tags: string[];
  featuredImage?: { url?: string; storageKey?: string; altText: string };
  byline?: string;
  status: BlogStatus;
  publishedAt?: Date;
  seo?: SeoMetadata;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export const blogPostSchema = new Schema<BlogPostRecord>({
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 180 },
  slug: { type: String, required: true, trim: true, lowercase: true, maxlength: 120, match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  excerpt: { type: String, trim: true, maxlength: 500 },
  body: { type: String, required: true, trim: true, minlength: 1, maxlength: 50000 },
  category: { type: String, trim: true, maxlength: 80 },
  tags: { type: [{ type: String, trim: true, maxlength: 60 }], default: [], validate: (items: string[]) => items.length <= 30 },
  featuredImage: { url: { type: String, trim: true, maxlength: 2048 }, storageKey: { type: String, trim: true, maxlength: 512 }, altText: { type: String, trim: true, maxlength: 240 } },
  byline: { type: String, trim: true, maxlength: 120 },
  status: { type: String, enum: BLOG_STATUSES, required: true, default: "draft" },
  publishedAt: { type: Date },
  seo: { title: { type: String, trim: true, maxlength: 70 }, description: { type: String, trim: true, maxlength: 180 }, canonicalPath: { type: String, trim: true, maxlength: 512 }, indexable: { type: Boolean, default: true } },
  createdBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
  updatedBy: { type: Schema.Types.ObjectId, ref: "AdminUser", select: false },
}, { collection: "blog_posts", timestamps: true, strict: "throw", autoCreate: false, autoIndex: false, minimize: false });

blogPostSchema.index({ slug: 1 }, { unique: true, name: "blog_posts_slug_unique" });
blogPostSchema.index({ status: 1, publishedAt: -1 }, { name: "blog_posts_status_published_at" });

export const BlogPostModel: Model<BlogPostRecord> =
  (mongoose.models.BlogPost as Model<BlogPostRecord> | undefined) ??
  mongoose.model<BlogPostRecord>("BlogPost", blogPostSchema, "blog_posts");
