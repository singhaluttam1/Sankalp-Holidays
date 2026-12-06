import { Types } from "mongoose";
import { connectToDatabase } from "../../../lib/db/mongoose";
import { parseObjectId } from "../../../lib/validation/object-id";
import type { CurrentAdmin } from "../../../lib/auth/current-admin";
import { rupeesToPaise } from "../../packages/schemas/money";
import { PackageModel } from "../../packages/models/package.model";
import type { PackageRecord } from "../../packages/types/package";
import { DestinationModel } from "../../destinations/models/destination.model";
import type { DestinationRecord } from "../../destinations/types/destination";
import { GalleryItemModel, type GalleryItemRecord } from "../../gallery/models/gallery-item.model";
import { OfferModel, type OfferRecord } from "../../offers/models/offer.model";
import { BlogPostModel, type BlogPostRecord } from "../../blog/models/blog-post.model";
import { writeAdminAuditLog } from "../../auth/repositories/admin-audit.repository";

export const ADMIN_CONTENT_RESOURCES = ["packages", "destinations", "gallery", "offers", "blog"] as const;
export type AdminContentResource = (typeof ADMIN_CONTENT_RESOURCES)[number];
export type AdminResourceQuery = { page: number; limit: number; q?: string; status?: string };
export type AdminResourcePage = { items: Array<Record<string, unknown>>; total: number };

function isResource(value: string): value is AdminContentResource {
  return (ADMIN_CONTENT_RESOURCES as readonly string[]).includes(value);
}

export function parseAdminContentResource(value: string): AdminContentResource | null {
  return isResource(value) ? value : null;
}

export async function listAdminReferenceChoices() {
  await connectToDatabase();
  const [destinations, packages] = await Promise.all([
    DestinationModel.find({ status: { $ne: "archived" } }).select("name slug").sort({ name: 1 }).limit(200).lean().exec(),
    PackageModel.find({ status: { $ne: "archived" } }).select("title slug").sort({ title: 1 }).limit(200).lean().exec(),
  ]);
  return {
    destinations: destinations.map((item) => ({ id: item._id.toHexString(), label: item.name })),
    packages: packages.map((item) => ({ id: item._id.toHexString(), label: item.title })),
  };
}

function safeRegex(value: string): RegExp {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

function serializeValue(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Types.ObjectId) return value.toHexString();
  if (Array.isArray(value)) return value.map(serializeValue);
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      if (key === "__v" || key === "passwordHash" || key === "createdBy" || key === "updatedBy") continue;
      result[key] = serializeValue(item);
    }
    return result;
  }
  return value;
}

function serializeDocument(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && "toObject" in value && typeof value.toObject === "function") {
    return serializeValue(value.toObject()) as Record<string, unknown>;
  }
  return serializeValue(value) as Record<string, unknown>;
}

function statusMatch(resource: AdminContentResource, status?: string): Record<string, unknown> {
  if (!status || status === "all") return {};
  if (resource === "gallery") {
    if (status === "published") return { isPublished: true };
    if (status === "draft") return { isPublished: false };
    return { _id: { $exists: false } };
  }
  return { status };
}

export async function listAdminContent(
  resource: AdminContentResource,
  options: AdminResourceQuery,
): Promise<AdminResourcePage> {
  await connectToDatabase();
  const search = options.q?.trim() ? safeRegex(options.q.trim().slice(0, 100)) : undefined;
  const searchMatch = search ? resource === "packages"
    ? { $or: [{ title: search }, { slug: search }] }
    : resource === "destinations"
      ? { $or: [{ name: search }, { slug: search }, { region: search }] }
      : resource === "blog"
        ? { $or: [{ title: search }, { slug: search }] }
        : resource === "offers"
          ? { $or: [{ title: search }, { slug: search }] }
          : { $or: [{ caption: search }, { altText: search }, { category: search }] }
    : {};
  const filter = { ...statusMatch(resource, options.status), ...searchMatch };
  const skip = (options.page - 1) * options.limit;
  let items: unknown[];
  let total: number;

  switch (resource) {
    case "packages":
      [items, total] = await Promise.all([
        PackageModel.find(filter).select("title slug category destinationIds duration priceFrom currency pricingNote images featured status updatedAt")
          .populate({ path: "destinationIds", select: "name slug" }).sort({ updatedAt: -1, _id: 1 }).skip(skip).limit(options.limit).lean().exec(),
        PackageModel.countDocuments(filter).exec(),
      ]);
      break;
    case "destinations":
      [items, total] = await Promise.all([
        DestinationModel.find(filter).select("name slug category region country shortDescription images status updatedAt")
          .sort({ updatedAt: -1, _id: 1 }).skip(skip).limit(options.limit).lean().exec(),
        DestinationModel.countDocuments(filter).exec(),
      ]);
      break;
    case "gallery":
      [items, total] = await Promise.all([
        GalleryItemModel.find(filter).select("assetUrl altText caption category packageId destinationId sortOrder isPublished updatedAt")
          .populate({ path: "packageId", select: "title slug" }).populate({ path: "destinationId", select: "name slug" })
          .sort({ sortOrder: 1, updatedAt: -1, _id: 1 }).skip(skip).limit(options.limit).lean().exec(),
        GalleryItemModel.countDocuments(filter).exec(),
      ]);
      break;
    case "offers":
      [items, total] = await Promise.all([
        OfferModel.find(filter).select("title slug description packageIds validFrom validUntil status updatedAt")
          .populate({ path: "packageIds", select: "title slug" }).sort({ validFrom: -1, _id: 1 }).skip(skip).limit(options.limit).lean().exec(),
        OfferModel.countDocuments(filter).exec(),
      ]);
      break;
    case "blog":
      [items, total] = await Promise.all([
        BlogPostModel.find(filter).select("title slug excerpt category byline status publishedAt updatedAt")
          .sort({ updatedAt: -1, _id: 1 }).skip(skip).limit(options.limit).lean().exec(),
        BlogPostModel.countDocuments(filter).exec(),
      ]);
      break;
  }

  return { items: items.map(serializeDocument), total };
}

export async function getAdminContent(resource: AdminContentResource, idValue: string): Promise<Record<string, unknown> | null> {
  const id = parseObjectId(idValue);
  if (!id) return null;
  await connectToDatabase();
  let item: unknown;
  switch (resource) {
    case "packages": item = await PackageModel.findById(id).select("-createdBy -updatedBy").lean().exec(); break;
    case "destinations": item = await DestinationModel.findById(id).select("-createdBy -updatedBy").lean().exec(); break;
    case "gallery": item = await GalleryItemModel.findById(id).select("-createdBy -updatedBy").lean().exec(); break;
    case "offers": item = await OfferModel.findById(id).select("-createdBy -updatedBy").lean().exec(); break;
    case "blog": item = await BlogPostModel.findById(id).select("-createdBy -updatedBy").lean().exec(); break;
  }
  return item ? serializeDocument(item) : null;
}

function objectValue(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new RangeError("Request body must be a JSON object.");
  return value as Record<string, unknown>;
}

function stringField(input: Record<string, unknown>, key: string, maxLength: number, required = false): string | undefined {
  const value = input[key];
  if (value === undefined || value === null || value === "") {
    if (required) throw new RangeError(`${key} is required.`);
    return undefined;
  }
  if (typeof value !== "string") throw new RangeError(`${key} must be text.`);
  const normalized = value.trim();
  if (normalized.length > maxLength || (required && !normalized)) throw new RangeError(`${key} is invalid.`);
  return normalized;
}

function optionalObject(input: Record<string, unknown>, key: string): Record<string, unknown> | undefined {
  const value = input[key];
  if (value === undefined || value === null || value === "") return undefined;
  return objectValue(value);
}

function stringArray(input: Record<string, unknown>, key: string, maxItems: number, maxItemLength: number): string[] | undefined {
  const value = input[key];
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > maxItems || !value.every((item) => typeof item === "string")) {
    throw new RangeError(`${key} must be a list of up to ${maxItems} text items.`);
  }
  return value.map((item) => item.trim()).filter(Boolean).map((item) => {
    if (item.length > maxItemLength) throw new RangeError(`${key} contains an item that is too long.`);
    return item;
  });
}

function idArray(input: Record<string, unknown>, key: string, maxItems: number): Types.ObjectId[] | undefined {
  const value = input[key];
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > maxItems) throw new RangeError(`${key} is invalid.`);
  const ids = value.map(parseObjectId);
  if (ids.some((id) => !id)) throw new RangeError(`${key} contains an invalid reference.`);
  const output = ids.filter((id): id is Types.ObjectId => id !== null);
  if (new Set(output.map((id) => id.toHexString())).size !== output.length) throw new RangeError(`${key} references must be unique.`);
  return output;
}

function booleanField(input: Record<string, unknown>, key: string): boolean | undefined {
  const value = input[key];
  if (value === undefined) return undefined;
  if (typeof value !== "boolean") throw new RangeError(`${key} must be true or false.`);
  return value;
}

function integerField(input: Record<string, unknown>, key: string, min: number, max: number): number | undefined {
  const value = input[key];
  if (value === undefined || value === null || value === "") return undefined;
  const numberValue = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  if (!Number.isSafeInteger(numberValue) || numberValue < min || numberValue > max) throw new RangeError(`${key} must be a whole number between ${min} and ${max}.`);
  return numberValue;
}

function urlField(input: Record<string, unknown>, key: string, maxLength = 2048): string | undefined {
  const value = stringField(input, key, maxLength);
  if (value === undefined) return undefined;
  if ((!/^https?:\/\//i.test(value) && !value.startsWith("/")) || value.startsWith("//")) {
    throw new RangeError(`${key} must be an https URL or a site-relative path.`);
  }
  return value;
}

function imageList(input: Record<string, unknown>, key: string, maxItems = 40): Array<Record<string, unknown>> | undefined {
  const value = input[key];
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > maxItems) throw new RangeError(`${key} must contain up to ${maxItems} images.`);
  return value.map((item, index) => {
    const image = objectValue(item);
    const url = urlField(image, "url");
    const storageKey = stringField(image, "storageKey", 512);
    const altText = stringField(image, "altText", 240, true);
    const caption = stringField(image, "caption", 300);
    const sortOrder = integerField(image, "sortOrder", 0, 100000) ?? index;
    if (!url && !storageKey) throw new RangeError(`${key}[${index}] needs a URL or storage key.`);
    return { ...(url ? { url } : {}), ...(storageKey ? { storageKey } : {}), altText, ...(caption ? { caption } : {}), sortOrder,
      ...(typeof image.isCover === "boolean" ? { isCover: image.isCover } : {}) };
  });
}

function seoFields(input: Record<string, unknown>): Record<string, unknown> | undefined {
  const seo = optionalObject(input, "seo");
  if (!seo) return undefined;
  const result: Record<string, unknown> = {};
  for (const key of ["title", "description", "canonicalPath"] as const) {
    const value = stringField(seo, key, key === "description" ? 180 : key === "title" ? 70 : 512);
    if (value !== undefined) result[key] = value;
  }
  const indexable = booleanField(seo, "indexable");
  if (indexable !== undefined) result.indexable = indexable;
  return result;
}

function itineraryDays(input: Record<string, unknown>): Array<Record<string, unknown>> | undefined {
  if (input.itinerary === undefined) return undefined;
  if (!Array.isArray(input.itinerary) || input.itinerary.length > 90) throw new RangeError("itinerary must contain up to 90 days.");
  return input.itinerary.map((item, index) => {
    const day = objectValue(item);
    const dayNumber = integerField(day, "dayNumber", 1, 90) ?? index + 1;
    const title = stringField(day, "title", 160, true);
    const description = stringField(day, "description", 3000, true);
    const places = stringArray(day, "places", 40, 120) ?? [];
    const meals = stringArray(day, "meals", 10, 80) ?? [];
    const accommodation = stringField(day, "accommodation", 500);
    return { dayNumber, title, description, places, meals, ...(accommodation ? { accommodation } : {}) };
  });
}

function departureList(input: Record<string, unknown>): Array<Record<string, unknown>> | undefined {
  if (input.departureDates === undefined) return undefined;
  if (!Array.isArray(input.departureDates) || input.departureDates.length > 100) throw new RangeError("departureDates must contain up to 100 dates.");
  return input.departureDates.map((item) => {
    const departure = objectValue(item);
    const startDate = dateField(departure, "startDate", true);
    const endDate = dateField(departure, "endDate");
    return { startDate, ...(endDate ? { endDate } : {}) };
  });
}

function optionalImage(input: Record<string, unknown>, key: string): Record<string, unknown> | null | undefined {
  if (!(key in input)) return undefined;
  if (input[key] === null || input[key] === "") return null;
  const image = objectValue(input[key]);
  const url = urlField(image, "url");
  const storageKey = stringField(image, "storageKey", 512);
  const altText = stringField(image, "altText", 240, true);
  if (!url && !storageKey) throw new RangeError(`${key} needs a URL or storage key.`);
  return { ...(url ? { url } : {}), ...(storageKey ? { storageKey } : {}), altText };
}

function dateField(input: Record<string, unknown>, key: string, required = false): Date | undefined {
  const value = input[key];
  if ((value === undefined || value === null || value === "") && !required) return undefined;
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) throw new RangeError(`${key} must be a valid date.`);
  return date;
}

function allowedEnum<T extends readonly string[]>(value: unknown, key: string, choices: T): T[number] | undefined {
  if (value === undefined || value === "") return undefined;
  if (typeof value !== "string" || !choices.includes(value)) throw new RangeError(`${key} has an unsupported value.`);
  return value as T[number];
}

function mapPackageInput(inputValue: unknown, admin: CurrentAdmin): Partial<PackageRecord> {
  const input = objectValue(inputValue);
  const output: Record<string, unknown> = {};
  const title = stringField(input, "title", 180, true);
  const slug = stringField(input, "slug", 120, true);
  const category = allowedEnum(input.category, "category", ["domestic", "international", "pilgrimage", "north_east", "group"] as const);
  if (title) output.title = title;
  if (slug) output.slug = slug.toLowerCase();
  if (category) output.category = category;
  const destinationIds = idArray(input, "destinationIds", 20);
  if (destinationIds) output.destinationIds = destinationIds;
  const summary = stringField(input, "summary", 500);
  const description = stringField(input, "description", 30000);
  const startLocation = stringField(input, "startLocation", 160);
  const endLocation = stringField(input, "endLocation", 160);
  const pricingNote = stringField(input, "pricingNote", 1000);
  const transportation = stringField(input, "transportation", 2000);
  const accommodation = stringField(input, "accommodation", 2000);
  if (summary !== undefined) output.summary = summary;
  if (description !== undefined) output.description = description;
  if (startLocation !== undefined) output.startLocation = startLocation;
  if (endLocation !== undefined) output.endLocation = endLocation;
  if (pricingNote !== undefined) output.pricingNote = pricingNote;
  if (transportation !== undefined) output.transportation = transportation;
  if (accommodation !== undefined) output.accommodation = accommodation;
  const days = integerField(input, "durationDays", 1, 90);
  const nights = integerField(input, "durationNights", 0, 90);
  const oldDuration = optionalObject(input, "duration");
  if (days !== undefined || nights !== undefined || oldDuration) {
    output.duration = {
      days: days ?? integerField(oldDuration ?? {}, "days", 1, 90),
      nights: nights ?? integerField(oldDuration ?? {}, "nights", 0, 90),
    };
  }
  if (input.priceFromRupees !== undefined || input.priceFrom !== undefined) {
    const amount = input.priceFromRupees ?? input.priceFrom;
    if (amount === "" || amount === null) output.priceFrom = undefined;
    else output.priceFrom = rupeesToPaise(typeof amount === "number" ? String(amount) : String(amount));
  }
  const highlights = stringArray(input, "highlights", 30, 240);
  const inclusions = stringArray(input, "inclusions", 40, 500);
  const exclusions = stringArray(input, "exclusions", 40, 500);
  const itinerary = itineraryDays(input);
  const departureDates = departureList(input);
  const images = imageList(input, "images");
  if (highlights) output.highlights = highlights;
  if (inclusions) output.inclusions = inclusions;
  if (exclusions) output.exclusions = exclusions;
  if (itinerary !== undefined) output.itinerary = itinerary;
  if (departureDates !== undefined) output.departureDates = departureDates;
  if (images !== undefined) output.images = images;
  const featured = booleanField(input, "featured");
  const status = allowedEnum(input.status, "status", ["draft", "published", "archived"] as const);
  if (featured !== undefined) output.featured = featured;
  if (status) output.status = status;
  const seo = seoFields(input);
  if (seo) output.seo = seo;
  output.currency = "INR";
  output.updatedBy = new Types.ObjectId(admin.id);
  return output as Partial<PackageRecord>;
}

function mapDestinationInput(inputValue: unknown, admin: CurrentAdmin): Partial<DestinationRecord> {
  const input = objectValue(inputValue);
  const output: Record<string, unknown> = {};
  const name = stringField(input, "name", 160, true);
  const slug = stringField(input, "slug", 120, true);
  const category = allowedEnum(input.category, "category", ["domestic", "international"] as const);
  const region = stringField(input, "region", 50, true);
  const country = stringField(input, "country", 100, true);
  const shortDescription = stringField(input, "shortDescription", 280, true);
  if (name) output.name = name;
  if (slug) output.slug = slug.toLowerCase();
  if (category) output.category = category;
  if (region) output.region = region.toLowerCase();
  if (country) output.country = country;
  if (shortDescription) output.shortDescription = shortDescription;
  const description = stringField(input, "description", 20000);
  const bestTimeToVisit = stringField(input, "bestTimeToVisit", 300);
  if (description !== undefined) output.description = description;
  if (bestTimeToVisit !== undefined) output.bestTimeToVisit = bestTimeToVisit;
  if (input.attractions !== undefined) {
    if (!Array.isArray(input.attractions) || input.attractions.length > 40) throw new RangeError("attractions must contain up to 40 entries.");
    output.attractions = input.attractions.map((item) => {
      const attraction = objectValue(item);
      const attractionName = stringField(attraction, "name", 120, true);
      const attractionDescription = stringField(attraction, "description", 1000);
      const image = optionalImage(attraction, "image");
      return { name: attractionName, ...(attractionDescription ? { description: attractionDescription } : {}), ...(image ? { image } : {}) };
    });
  }
  const images = imageList(input, "images");
  if (images) output.images = images;
  const relatedDestinationIds = idArray(input, "relatedDestinationIds", 40);
  if (relatedDestinationIds) output.relatedDestinationIds = relatedDestinationIds;
  const status = allowedEnum(input.status, "status", ["draft", "published", "archived"] as const);
  if (status) output.status = status;
  const seo = seoFields(input);
  if (seo) output.seo = seo;
  output.updatedBy = new Types.ObjectId(admin.id);
  return output as Partial<DestinationRecord>;
}

function mapGalleryInput(inputValue: unknown, admin: CurrentAdmin): Partial<GalleryItemRecord> {
  const input = objectValue(inputValue);
  const output: Record<string, unknown> = {};
  const assetUrl = urlField(input, "assetUrl");
  const storageKey = stringField(input, "storageKey", 512);
  const altText = stringField(input, "altText", 240, true);
  const caption = stringField(input, "caption", 500);
  const category = stringField(input, "category", 80);
  if (assetUrl !== undefined) output.assetUrl = assetUrl;
  if (storageKey !== undefined) output.storageKey = storageKey;
  if (altText) output.altText = altText;
  if (caption !== undefined) output.caption = caption;
  if (category !== undefined) output.category = category.toLowerCase();
  const packageId = input.packageId === "" || input.packageId === null ? null : input.packageId === undefined ? undefined : parseObjectId(input.packageId);
  const destinationId = input.destinationId === "" || input.destinationId === null ? null : input.destinationId === undefined ? undefined : parseObjectId(input.destinationId);
  if (input.packageId !== undefined && input.packageId !== "" && !packageId) throw new RangeError("packageId is invalid.");
  if (input.destinationId !== undefined && input.destinationId !== "" && !destinationId) throw new RangeError("destinationId is invalid.");
  if (input.packageId !== undefined) output.packageId = packageId ?? undefined;
  if (input.destinationId !== undefined) output.destinationId = destinationId ?? undefined;
  const sortOrder = integerField(input, "sortOrder", 0, 100000);
  const isPublished = booleanField(input, "isPublished");
  if (sortOrder !== undefined) output.sortOrder = sortOrder;
  if (isPublished !== undefined) output.isPublished = isPublished;
  output.updatedBy = new Types.ObjectId(admin.id);
  return output as Partial<GalleryItemRecord>;
}

function mapOfferInput(inputValue: unknown, admin: CurrentAdmin): Partial<OfferRecord> {
  const input = objectValue(inputValue);
  const output: Record<string, unknown> = {};
  const title = stringField(input, "title", 180, true);
  const slug = stringField(input, "slug", 120, true);
  const description = stringField(input, "description", 5000, true);
  if (title) output.title = title;
  if (slug) output.slug = slug.toLowerCase();
  if (description) output.description = description;
  const packageIds = idArray(input, "packageIds", 50);
  if (packageIds) output.packageIds = packageIds;
  const validFrom = dateField(input, "validFrom", true);
  const validUntil = dateField(input, "validUntil", true);
  if (validFrom) output.validFrom = validFrom;
  if (validUntil) output.validUntil = validUntil;
  const image = optionalImage(input, "image");
  if (image !== undefined) output.image = image;
  const status = allowedEnum(input.status, "status", ["draft", "published", "archived"] as const);
  if (status) output.status = status;
  output.updatedBy = new Types.ObjectId(admin.id);
  return output as Partial<OfferRecord>;
}

function mapBlogInput(inputValue: unknown, admin: CurrentAdmin): Partial<BlogPostRecord> {
  const input = objectValue(inputValue);
  const output: Record<string, unknown> = {};
  const title = stringField(input, "title", 180, true);
  const slug = stringField(input, "slug", 120, true);
  const body = stringField(input, "body", 50000, true);
  if (title) output.title = title;
  if (slug) output.slug = slug.toLowerCase();
  if (body) output.body = body;
  const excerpt = stringField(input, "excerpt", 500);
  const category = stringField(input, "category", 80);
  const byline = stringField(input, "byline", 120);
  if (excerpt !== undefined) output.excerpt = excerpt;
  if (category !== undefined) output.category = category;
  if (byline !== undefined) output.byline = byline;
  const tags = stringArray(input, "tags", 30, 60);
  if (tags) output.tags = tags;
  const featuredImage = optionalImage(input, "featuredImage");
  if (featuredImage !== undefined) output.featuredImage = featuredImage;
  const publishedAt = dateField(input, "publishedAt");
  if (input.publishedAt !== undefined) output.publishedAt = publishedAt;
  const status = allowedEnum(input.status, "status", ["draft", "published", "archived"] as const);
  if (status) {
    output.status = status;
    if (status === "published" && publishedAt === undefined) output.publishedAt = new Date();
  }
  const seo = seoFields(input);
  if (seo) output.seo = seo;
  output.updatedBy = new Types.ObjectId(admin.id);
  return output as Partial<BlogPostRecord>;
}

async function audit(actor: CurrentAdmin, resource: string, action: string, id: string, summary: string) {
  try {
    await writeAdminAuditLog({ actor, action, entityType: resource, entityId: id, summary });
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Admin Audit] ${resource} ${action} was not recorded (${errorName}).`);
  }
}

async function verifyReferences(resource: AdminContentResource, data: Record<string, unknown>) {
  const destinationIds = resource === "packages" || resource === "destinations" ? data.destinationIds ?? data.relatedDestinationIds : undefined;
  if (destinationIds) {
    const ids = destinationIds as Types.ObjectId[];
    const count = await DestinationModel.countDocuments({ _id: { $in: ids } }).exec();
    if (count !== ids.length) throw new RangeError("One or more selected destinations no longer exist.");
  }
  if (resource === "gallery") {
    const packageId = data.packageId as Types.ObjectId | undefined;
    const destinationId = data.destinationId as Types.ObjectId | undefined;
    if (packageId && !(await PackageModel.exists({ _id: packageId }))) throw new RangeError("The selected package does not exist.");
    if (destinationId && !(await DestinationModel.exists({ _id: destinationId }))) throw new RangeError("The selected destination does not exist.");
  }
  if (resource === "offers" && data.packageIds) {
    const ids = data.packageIds as Types.ObjectId[];
    const count = await PackageModel.countDocuments({ _id: { $in: ids } }).exec();
    if (count !== ids.length) throw new RangeError("One or more selected packages no longer exist.");
  }
}

export async function saveAdminContent(
  resource: AdminContentResource,
  payload: unknown,
  actor: CurrentAdmin,
  idValue?: string,
): Promise<Record<string, unknown>> {
  await connectToDatabase();
  const parsedId = idValue ? parseObjectId(idValue) : null;
  if (idValue && !parsedId) throw new RangeError("Resource id is invalid.");
  let result: unknown;
  let summary = "Content created";
  const update = async <T extends object>(
    Model: import("mongoose").Model<T>,
    data: Partial<T>,
  ): Promise<unknown> => {
    if (parsedId) {
      const document = await Model.findById(parsedId).exec();
      if (!document) return null;
      document.set(data);
      await document.save();
      return document;
    }
    const document = new Model(data);
    await document.save();
    return document;
  };

  switch (resource) {
    case "packages": {
      const data = mapPackageInput(payload, actor);
      await verifyReferences(resource, data as Record<string, unknown>);
      if (!parsedId) data.createdBy = new Types.ObjectId(actor.id);
      result = await update(PackageModel, data);
      summary = parsedId ? "Package updated" : "Package created";
      break;
    }
    case "destinations": {
      const data = mapDestinationInput(payload, actor);
      await verifyReferences(resource, data as Record<string, unknown>);
      if (!parsedId) data.createdBy = new Types.ObjectId(actor.id);
      result = await update(DestinationModel, data);
      summary = parsedId ? "Destination updated" : "Destination created";
      break;
    }
    case "gallery": {
      const data = mapGalleryInput(payload, actor);
      await verifyReferences(resource, data as Record<string, unknown>);
      if (!parsedId) data.createdBy = new Types.ObjectId(actor.id);
      result = await update(GalleryItemModel, data);
      summary = parsedId ? "Gallery item updated" : "Gallery item created";
      break;
    }
    case "offers": {
      const data = mapOfferInput(payload, actor);
      await verifyReferences(resource, data as Record<string, unknown>);
      if (!parsedId) data.createdBy = new Types.ObjectId(actor.id);
      result = await update(OfferModel, data);
      summary = parsedId ? "Offer updated" : "Offer created";
      break;
    }
    case "blog": {
      const data = mapBlogInput(payload, actor);
      if (!parsedId) data.createdBy = new Types.ObjectId(actor.id);
      result = await update(BlogPostModel, data);
      summary = parsedId ? "Blog post updated" : "Blog post created";
      break;
    }
  }

  if (!result) throw new RangeError("The requested record was not found.");
  const output = serializeDocument(result);
  const id = typeof output._id === "string" ? output._id : "";
  await audit(actor, resource, parsedId ? "updated" : "created", id, summary);
  return output;
}

export async function archiveAdminContent(resource: AdminContentResource, idValue: string, actor: CurrentAdmin) {
  const id = parseObjectId(idValue);
  if (!id) throw new RangeError("Resource id is invalid.");
  await connectToDatabase();
  let result: unknown;
  switch (resource) {
    case "packages": result = await PackageModel.findByIdAndUpdate(id, { $set: { status: "archived", updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec(); break;
    case "destinations": result = await DestinationModel.findByIdAndUpdate(id, { $set: { status: "archived", updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec(); break;
    case "gallery": result = await GalleryItemModel.findByIdAndUpdate(id, { $set: { isPublished: false, updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec(); break;
    case "offers": result = await OfferModel.findByIdAndUpdate(id, { $set: { status: "archived", updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec(); break;
    case "blog": result = await BlogPostModel.findByIdAndUpdate(id, { $set: { status: "archived", updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec(); break;
  }
  if (!result) return null;
  await audit(actor, resource, "archived", id.toHexString(), `${resource} record archived`);
  return serializeDocument(result);
}

export async function changeAdminContentStatus(
  resource: AdminContentResource,
  idValue: string,
  status: string,
  actor: CurrentAdmin,
) {
  const id = parseObjectId(idValue);
  if (!id) throw new RangeError("Resource id is invalid.");
  await connectToDatabase();
  let result: unknown;
  if (resource === "gallery") {
    if (status !== "published" && status !== "draft") throw new RangeError("Gallery state is invalid.");
    result = await GalleryItemModel.findByIdAndUpdate(id, { $set: { isPublished: status === "published", updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec();
  } else {
    if (status !== "published" && status !== "draft") throw new RangeError("Publication state is invalid.");
    switch (resource) {
      case "packages": result = await PackageModel.findByIdAndUpdate(id, { $set: { status, updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec(); break;
      case "destinations": result = await DestinationModel.findByIdAndUpdate(id, { $set: { status, updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec(); break;
      case "offers": result = await OfferModel.findByIdAndUpdate(id, { $set: { status, updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec(); break;
      case "blog": result = await BlogPostModel.findByIdAndUpdate(id, { $set: { status, ...(status === "published" ? { publishedAt: new Date() } : {}), updatedBy: new Types.ObjectId(actor.id) } }, { new: true, runValidators: true }).exec(); break;
    }
  }
  if (!result) return null;
  await audit(actor, resource, status, id.toHexString(), `${resource} set to ${status}`);
  return serializeDocument(result);
}
