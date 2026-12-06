import { connectToDatabase } from "../../../lib/db/mongoose";
import { Types } from "mongoose";
import { BlogPostModel, type BlogPostRecord } from "../models/blog-post.model";

function publicPost(record: BlogPostRecord & { _id: Types.ObjectId }, includeBody: boolean) {
  return {
    id: record._id.toHexString(), title: record.title, slug: record.slug,
    ...(record.excerpt ? { excerpt: record.excerpt } : {}), ...(includeBody ? { body: record.body } : {}),
    ...(record.category ? { category: record.category } : {}), tags: record.tags,
    ...(record.featuredImage?.url ? { featuredImage: { url: record.featuredImage.url, altText: record.featuredImage.altText ?? record.title } } : {}),
    ...(record.byline ? { byline: record.byline } : {}), ...(record.publishedAt ? { publishedAt: record.publishedAt.toISOString() } : {}), ...(record.seo ? { seo: record.seo } : {}),
  };
}

export async function listPublicBlogPosts(options: { page: number; limit: number }) {
  await connectToDatabase();
  const filter = { status: "published" as const, publishedAt: { $lte: new Date() } };
  const [records, total] = await Promise.all([
    BlogPostModel.find(filter).select("title slug excerpt category tags featuredImage byline publishedAt seo")
      .sort({ publishedAt: -1, _id: -1 }).skip((options.page - 1) * options.limit).limit(options.limit).lean().exec(),
    BlogPostModel.countDocuments(filter).exec(),
  ]);
  return { total, items: records.map((record) => publicPost(record, false)) };
}

export async function getPublicBlogPost(slug: string) {
  await connectToDatabase();
  const record = await BlogPostModel.findOne({ slug, status: "published", publishedAt: { $lte: new Date() } })
    .select("title slug excerpt body category tags featuredImage byline publishedAt seo").lean().exec();
  return record ? publicPost(record, true) : null;
}
