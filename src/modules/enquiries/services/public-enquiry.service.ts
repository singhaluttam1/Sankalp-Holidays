import { connectToDatabase } from "../../../lib/db/mongoose";
import { parseObjectId } from "../../../lib/validation/object-id";
import { DestinationModel } from "../../destinations/models/destination.model";
import { PackageModel } from "../../packages/models/package.model";
import { EnquiryModel } from "../models/enquiry.model";

type EnquirySubmission = {
  customerName?: unknown;
  phone?: unknown;
  email?: unknown;
  destinationId?: unknown;
  packageId?: unknown;
  travelDate?: unknown;
  adults?: unknown;
  children?: unknown;
  budgetAmount?: unknown;
  message?: unknown;
};

function text(value: unknown, label: string, max: number, required = false): string | undefined {
  if (value === undefined || value === null || value === "") {
    if (required) throw new RangeError(`${label} is required.`);
    return undefined;
  }
  if (typeof value !== "string") throw new RangeError(`${label} must be text.`);
  const normalized = value.trim();
  if ((required && !normalized) || normalized.length > max) throw new RangeError(`${label} is invalid.`);
  return normalized;
}

function integer(value: unknown, label: string, minimum: number, maximum: number, fallback?: number): number {
  if ((value === undefined || value === "") && fallback !== undefined) return fallback;
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum) throw new RangeError(`${label} must be a whole number from ${minimum} to ${maximum}.`);
  return parsed;
}

function dateValue(value: unknown): Date | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") throw new RangeError("travelDate must be a date.");
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new RangeError("travelDate must be a valid date.");
  return date;
}

export async function createPublicEnquiry(payload: unknown) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new RangeError("Request body must be a JSON object.");
  const input = payload as EnquirySubmission;
  const customerName = text(input.customerName, "Full name", 160, true) as string;
  const phone = (text(input.phone, "Mobile number", 32, true) as string).replace(/[\s().-]/g, "");
  if (!/^\+?[0-9]{7,15}$/.test(phone)) throw new RangeError("Enter a valid mobile number, including country code if needed.");
  const email = text(input.email, "Email", 254)?.toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RangeError("Enter a valid email address.");
  const destinationId = input.destinationId ? parseObjectId(input.destinationId) : null;
  const packageId = input.packageId ? parseObjectId(input.packageId) : null;
  if (input.destinationId && !destinationId) throw new RangeError("Choose a valid destination.");
  if (input.packageId && !packageId) throw new RangeError("Choose a valid package.");
  const travelDate = dateValue(input.travelDate);
  const adults = integer(input.adults, "Adults", 1, 100, 1);
  const children = integer(input.children, "Children", 0, 100, 0);
  if (adults + children > 100) throw new RangeError("The total number of travellers cannot exceed 100.");
  const budgetAmount = input.budgetAmount === undefined || input.budgetAmount === "" ? undefined : integer(input.budgetAmount, "Budget in rupees", 0, 100_000_000);
  const message = text(input.message, "Additional requirements", 5000);
  if (!destinationId && !packageId && !message) throw new RangeError("Choose a destination or package, or describe the trip you have in mind.");

  await connectToDatabase();
  const [destination, packageRecord] = await Promise.all([
    destinationId ? DestinationModel.findOne({ _id: destinationId, status: "published" }).select("_id").lean().exec() : Promise.resolve(null),
    packageId ? PackageModel.findOne({ _id: packageId, status: "published" }).select("title destinationIds").lean().exec() : Promise.resolve(null),
  ]);
  if (destinationId && !destination) throw new RangeError("That destination is not currently available.");
  if (packageId && !packageRecord) throw new RangeError("That package is not currently available.");
  if (destinationId && packageRecord && !packageRecord.destinationIds.some((item) => item.toHexString() === destinationId.toHexString())) {
    throw new RangeError("Choose a destination associated with the selected package.");
  }
  const record = await EnquiryModel.create({
    customerName, phone, ...(email ? { email } : {}), ...(destinationId ? { destinationId } : {}),
    ...(packageId ? { packageId, packageTitleSnapshot: packageRecord?.title } : {}), ...(travelDate ? { travelDate } : {}),
    travellerCounts: { adults, children }, ...(budgetAmount !== undefined ? { budgetAmount } : {}), ...(message ? { message } : {}),
    source: packageId ? "package_page" : destinationId ? "destination_page" : "general_contact", status: "new",
    statusHistory: [{ to: "new", createdAt: new Date() }], internalNotes: [],
  });
  return { id: record._id.toHexString(), status: record.status, receivedAt: record.createdAt?.toISOString() };
}
