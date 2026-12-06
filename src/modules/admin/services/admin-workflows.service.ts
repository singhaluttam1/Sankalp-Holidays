import { Types } from "mongoose";
import { connectToDatabase } from "../../../lib/db/mongoose";
import { parseObjectId } from "../../../lib/validation/object-id";
import type { CurrentAdmin } from "../../../lib/auth/current-admin";
import { EnquiryModel, ENQUIRY_STATUSES, type EnquiryStatus } from "../../enquiries/models/enquiry.model";
import { ReviewModel, REVIEW_MODERATION_STATUSES, type ReviewModerationStatus } from "../../reviews/models/review.model";
import { SiteSettingsModel, type SiteSettingsRecord } from "../../settings/models/site-settings.model";
import { AdminAuditLogModel } from "../../auth/models/admin-audit-log.model";
import { writeAdminAuditLog } from "../../auth/repositories/admin-audit.repository";

export type AdminListQuery = { page: number; limit: number; q?: string; status?: string };

function safeRegex(value: string): RegExp {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

function jsonValue(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (value instanceof Types.ObjectId) return value.toHexString();
  if (Array.isArray(value)) return value.map(jsonValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).filter(([key]) => key !== "__v" && key !== "passwordHash").map(([key, item]) => [key, jsonValue(item)]));
  }
  return value;
}

function objectBody(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new RangeError("Request body must be a JSON object.");
  return value as Record<string, unknown>;
}

function bodyText(input: Record<string, unknown>, key: string, limit: number, required = false): string | undefined {
  const value = input[key];
  if (value === undefined || value === null || value === "") {
    if (required) throw new RangeError(`${key} is required.`);
    return undefined;
  }
  if (typeof value !== "string") throw new RangeError(`${key} must be text.`);
  const text = value.trim();
  if ((required && !text) || text.length > limit) throw new RangeError(`${key} is invalid.`);
  return text;
}

async function audit(actor: CurrentAdmin, action: string, entityType: string, entityId: string, summary: string) {
  try {
    await writeAdminAuditLog({ actor, action, entityType, entityId, summary });
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Admin Audit] ${entityType} ${action} was not recorded (${errorName}).`);
  }
}

function listFilter(query: AdminListQuery, allowedStatuses: readonly string[]) {
  const filter: Record<string, unknown> = {};
  if (query.status && query.status !== "all" && allowedStatuses.includes(query.status)) filter.status = query.status;
  const q = query.q?.trim().slice(0, 100);
  if (q) {
    const regex = safeRegex(q);
    filter.$or = [{ customerName: regex }, { phone: regex }, { email: regex }, { packageTitleSnapshot: regex }];
  }
  return filter;
}

export async function listAdminEnquiries(query: AdminListQuery) {
  await connectToDatabase();
  const filter = listFilter(query, ENQUIRY_STATUSES);
  const [items, total] = await Promise.all([
    EnquiryModel.find(filter).select("customerName phone email destinationId packageId packageTitleSnapshot travelDate travellerCounts budgetAmount budgetCurrency message status statusHistory internalNotes source createdAt updatedAt")
      .populate({ path: "destinationId", select: "name slug" }).populate({ path: "packageId", select: "title slug" })
      .sort({ createdAt: -1, _id: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean().exec(),
    EnquiryModel.countDocuments(filter).exec(),
  ]);
  return { items: items.map(jsonValue), total };
}

export async function getAdminEnquiry(idValue: string) {
  const id = parseObjectId(idValue);
  if (!id) return null;
  await connectToDatabase();
  const item = await EnquiryModel.findById(id).populate({ path: "destinationId", select: "name slug" }).populate({ path: "packageId", select: "title slug" }).lean().exec();
  return item ? jsonValue(item) : null;
}

export async function updateAdminEnquiry(idValue: string, payload: unknown, actor: CurrentAdmin) {
  const id = parseObjectId(idValue);
  if (!id) throw new RangeError("Enquiry id is invalid.");
  const input = objectBody(payload);
  await connectToDatabase();
  const item = await EnquiryModel.findById(id).exec();
  if (!item) return null;
  let changed = false;
  const auditEntries: Array<{ action: string; summary: string }> = [];
  const status = input.status;
  if (status !== undefined) {
    if (typeof status !== "string" || !ENQUIRY_STATUSES.includes(status as EnquiryStatus)) throw new RangeError("Enquiry status is invalid.");
    if (status !== item.status) {
      item.statusHistory.push({ from: item.status, to: status as EnquiryStatus, actorId: new Types.ObjectId(actor.id), createdAt: new Date() });
      item.status = status as EnquiryStatus;
      changed = true;
      auditEntries.push({ action: "status_changed", summary: `Enquiry status changed to ${status}` });
    }
  }
  const note = bodyText(input, "note", 3000);
  if (note) {
    item.internalNotes.push({ text: note, authorId: new Types.ObjectId(actor.id), createdAt: new Date() });
    changed = true;
    auditEntries.push({ action: "note_added", summary: "Internal enquiry note added" });
  }
  if (!changed) throw new RangeError("Choose a status change or add an internal note.");
  await item.save();
  for (const entry of auditEntries) await audit(actor, entry.action, "enquiry", id.toHexString(), entry.summary);
  return jsonValue(item);
}

function reviewFilter(query: AdminListQuery) {
  const filter: Record<string, unknown> = {};
  if (query.status && query.status !== "all" && REVIEW_MODERATION_STATUSES.includes(query.status as ReviewModerationStatus)) filter.moderationStatus = query.status;
  const q = query.q?.trim().slice(0, 100);
  if (q) {
    const regex = safeRegex(q);
    filter.$or = [{ customerName: regex }, { reviewText: regex }, { packageTitleSnapshot: regex }];
  }
  return filter;
}

export async function listAdminReviews(query: AdminListQuery, includePrivate: boolean) {
  await connectToDatabase();
  const filter = reviewFilter(query);
  const privateSelection = includePrivate ? " +contactEmail +contactPhone" : "";
  const [items, total] = await Promise.all([
    ReviewModel.find(filter).select(`customerName packageId packageTitleSnapshot travelDate rating reviewText customerPhoto moderationStatus isVerifiedTraveller verifiedBy verifiedAt featured createdAt updatedAt +moderationNotes +verificationHistory${privateSelection}`)
      .populate({ path: "packageId", select: "title slug" }).populate({ path: "verifiedBy", select: "name" })
      .sort({ createdAt: -1, _id: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean().exec(),
    ReviewModel.countDocuments(filter).exec(),
  ]);
  return { items: items.map(jsonValue), total };
}

export async function getAdminReview(idValue: string, includePrivate: boolean) {
  const id = parseObjectId(idValue);
  if (!id) return null;
  await connectToDatabase();
  const privateSelection = includePrivate ? " +contactEmail +contactPhone" : "";
  const item = await ReviewModel.findById(id).select(`+moderationNotes +verificationHistory${privateSelection}`)
    .populate({ path: "packageId", select: "title slug" }).populate({ path: "verifiedBy", select: "name" }).lean().exec();
  return item ? jsonValue(item) : null;
}

export async function updateAdminReview(idValue: string, payload: unknown, actor: CurrentAdmin) {
  const id = parseObjectId(idValue);
  if (!id) throw new RangeError("Review id is invalid.");
  const input = objectBody(payload);
  await connectToDatabase();
  const item = await ReviewModel.findById(id).select("+moderationNotes +verificationHistory +contactEmail +contactPhone").exec();
  if (!item) return null;
  const action = input.action;
  let summary = "Review updated";
  let auditAction = "updated";
  if (action === "moderate") {
    const status = input.status;
    if (typeof status !== "string" || !["approved", "rejected", "hidden"].includes(status)) throw new RangeError("Review moderation state is invalid.");
    item.moderationStatus = status as ReviewModerationStatus;
    if (status !== "approved") item.featured = false;
    summary = `Review ${status}`;
    auditAction = status;
  } else if (action === "verify") {
    if (typeof input.verified !== "boolean") throw new RangeError("verified must be true or false.");
    item.isVerifiedTraveller = input.verified;
    item.verifiedBy = input.verified ? new Types.ObjectId(actor.id) : undefined;
    item.verifiedAt = input.verified ? new Date() : undefined;
    item.verificationHistory.push({ verified: input.verified, actorId: new Types.ObjectId(actor.id), createdAt: new Date() });
    summary = input.verified ? "Traveller verification confirmed" : "Traveller verification revoked";
    auditAction = input.verified ? "verified" : "verification_revoked";
  } else if (action === "feature") {
    if (typeof input.featured !== "boolean") throw new RangeError("featured must be true or false.");
    if (input.featured && item.moderationStatus !== "approved") throw new RangeError("Only approved reviews can be featured.");
    item.featured = input.featured;
    summary = input.featured ? "Review featured" : "Review unfeatured";
    auditAction = input.featured ? "featured" : "unfeatured";
  } else if (action === "note") {
    const note = bodyText(input, "note", 2000, true);
    item.moderationNotes.push(note as string);
    summary = "Internal review note added";
    auditAction = "note_added";
  } else {
    throw new RangeError("Review action is not supported.");
  }
  await item.save();
  await audit(actor, auditAction, "review", id.toHexString(), summary);
  return jsonValue(item);
}

function stringList(input: Record<string, unknown>, key: string, max: number, length: number): string[] {
  const value = input[key] ?? [];
  if (!Array.isArray(value) || value.length > max || !value.every((item) => typeof item === "string")) throw new RangeError(`${key} must be a list of up to ${max} text items.`);
  return value.map((item) => item.trim()).filter(Boolean).map((item) => {
    if (item.length > length) throw new RangeError(`${key} contains an item that is too long.`);
    return item;
  });
}

function httpUrl(value: string, label: string) {
  try {
    const parsed = new URL(value);
    if (!["https:", "http:"].includes(parsed.protocol)) throw new Error();
  } catch {
    throw new RangeError(`${label} must be a valid HTTP or HTTPS URL.`);
  }
}

export async function getAdminSiteSettings() {
  await connectToDatabase();
  const item = await SiteSettingsModel.findOne({ key: "primary" }).select("-updatedBy").lean().exec();
  return item ? jsonValue(item) : null;
}

export async function saveAdminSiteSettings(payload: unknown, actor: CurrentAdmin) {
  const input = objectBody(payload);
  const companyName = bodyText(input, "companyName", 160, true);
  const description = input.description === undefined ? undefined : bodyText(input, "description", 2000) ?? "";
  const officeAddress = input.officeAddress === undefined ? undefined : bodyText(input, "officeAddress", 1000) ?? "";
  const footerContent = input.footerContent === undefined ? undefined : bodyText(input, "footerContent", 2000) ?? "";
  const phones = stringList(input, "phones", 10, 32);
  const emails = stringList(input, "emails", 10, 254).map((email) => email.toLowerCase());
  for (const email of emails) if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RangeError("Each email must be valid.");
  let logo: SiteSettingsRecord["logo"];
  const unsetLogo = input.logo === null || input.logo === "";
  if (input.logo !== undefined) {
    if (input.logo === null || input.logo === "") logo = undefined;
    else {
      const value = objectBody(input.logo);
      const url = bodyText(value, "url", 2048);
      const storageKey = bodyText(value, "storageKey", 512);
      const altText = bodyText(value, "altText", 240);
      if (!url && !storageKey) throw new RangeError("Logo needs a URL or storage key.");
      if (url?.startsWith("//")) throw new RangeError("Logo URL must be site-relative or an HTTP(S) URL.");
      if (url && !url.startsWith("/")) httpUrl(url, "Logo URL");
      logo = { ...(url ? { url } : {}), ...(storageKey ? { storageKey } : {}), ...(altText ? { altText } : {}) };
    }
  }
  const socialValue = input.socialLinks ?? [];
  if (!Array.isArray(socialValue) || socialValue.length > 20) throw new RangeError("socialLinks must contain up to 20 links.");
  const socialLinks = socialValue.map((entry) => {
    const social = objectBody(entry);
    const platform = bodyText(social, "platform", 50, true) as string;
    const url = bodyText(social, "url", 2048, true) as string;
    httpUrl(url, "Social link");
    return { platform, url };
  });
  await connectToDatabase();
  const set: Record<string, unknown> = { companyName, phones, emails, socialLinks, updatedBy: new Types.ObjectId(actor.id) };
  const unset: Record<string, 1> = {};
  for (const [key, value] of [["description", description], ["officeAddress", officeAddress], ["footerContent", footerContent]] as const) {
    if (value === undefined) continue;
    if (value === "") unset[key] = 1;
    else set[key] = value;
  }
  if (logo !== undefined && !unsetLogo) set.logo = logo;
  else if (unsetLogo) unset.logo = 1;
  const item = await SiteSettingsModel.findOneAndUpdate({ key: "primary" }, {
    $set: set,
    $setOnInsert: { key: "primary" },
    ...(Object.keys(unset).length ? { $unset: unset } : {}),
  }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).select("-updatedBy").exec();
  await audit(actor, "updated", "site_settings", item._id.toHexString(), "Primary site settings updated");
  return jsonValue(item);
}

export async function listAdminAudit(query: { page: number; limit: number; entityType?: string }) {
  await connectToDatabase();
  const filter = query.entityType && query.entityType !== "all" ? { entityType: query.entityType } : {};
  const [items, total] = await Promise.all([
    AdminAuditLogModel.find(filter).select("adminUserId action entityType entityId summary createdAt")
      .populate({ path: "adminUserId", select: "name email" }).sort({ createdAt: -1, _id: -1 })
      .skip((query.page - 1) * query.limit).limit(query.limit).lean().exec(),
    AdminAuditLogModel.countDocuments(filter).exec(),
  ]);
  return { items: items.map(jsonValue), total };
}

export function isPrivateReviewContactAllowed(role: string): boolean {
  return role === "super_admin" || role === "admin";
}
