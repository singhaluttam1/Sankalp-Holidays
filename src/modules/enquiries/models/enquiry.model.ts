import mongoose, { Schema, type Model, type Types } from "mongoose";

export const ENQUIRY_STATUSES = ["new", "contacted", "follow_up_required", "converted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export type EnquiryNote = { text: string; authorId: Types.ObjectId; createdAt: Date };
export type EnquiryStatusChange = {
  from?: EnquiryStatus;
  to: EnquiryStatus;
  actorId?: Types.ObjectId;
  createdAt: Date;
};
export type EnquiryRecord = {
  customerName: string;
  phone: string;
  email?: string;
  destinationId?: Types.ObjectId;
  packageId?: Types.ObjectId;
  packageTitleSnapshot?: string;
  travelDate?: Date;
  travellerCounts: { adults: number; children: number };
  budgetAmount?: number;
  budgetCurrency: "INR";
  message?: string;
  status: EnquiryStatus;
  statusHistory: EnquiryStatusChange[];
  internalNotes: EnquiryNote[];
  source: "package_page" | "destination_page" | "general_contact" | "other";
  createdAt?: Date;
  updatedAt?: Date;
};

const noteSchema = new Schema<EnquiryNote>({
  text: { type: String, required: true, trim: true, minlength: 1, maxlength: 3000 },
  authorId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true },
  createdAt: { type: Date, required: true, default: Date.now },
}, { _id: false, strict: "throw" });

const statusChangeSchema = new Schema<EnquiryStatusChange>({
  from: { type: String, enum: ENQUIRY_STATUSES },
  to: { type: String, enum: ENQUIRY_STATUSES, required: true },
  actorId: { type: Schema.Types.ObjectId, ref: "AdminUser" },
  createdAt: { type: Date, required: true, default: Date.now },
}, { _id: false, strict: "throw" });

export const enquirySchema = new Schema<EnquiryRecord>({
  customerName: { type: String, required: true, trim: true, minlength: 1, maxlength: 160 },
  phone: { type: String, required: true, trim: true, minlength: 7, maxlength: 32 },
  email: { type: String, trim: true, lowercase: true, maxlength: 254 },
  destinationId: { type: Schema.Types.ObjectId, ref: "Destination" },
  packageId: { type: Schema.Types.ObjectId, ref: "Package" },
  packageTitleSnapshot: { type: String, trim: true, maxlength: 180 },
  travelDate: { type: Date },
  travellerCounts: {
    adults: { type: Number, min: 0, max: 100, validate: Number.isSafeInteger, required: true, default: 1 },
    children: { type: Number, min: 0, max: 100, validate: Number.isSafeInteger, required: true, default: 0 },
  },
  budgetAmount: { type: Number, min: 0, validate: Number.isSafeInteger },
  budgetCurrency: { type: String, enum: ["INR"], required: true, default: "INR" },
  message: { type: String, trim: true, maxlength: 5000 },
  status: { type: String, enum: ENQUIRY_STATUSES, required: true, default: "new" },
  statusHistory: { type: [statusChangeSchema], default: [] },
  internalNotes: { type: [noteSchema], default: [] },
  source: { type: String, enum: ["package_page", "destination_page", "general_contact", "other"], required: true, default: "other" },
}, {
  collection: "enquiries", timestamps: true, strict: "throw", autoCreate: false, autoIndex: false, minimize: false,
});

enquirySchema.index({ status: 1, createdAt: -1 }, { name: "enquiries_status_created_at" });
enquirySchema.index({ phone: 1, createdAt: -1 }, { name: "enquiries_phone_created_at" });
enquirySchema.index({ packageId: 1, createdAt: -1 }, { name: "enquiries_package_created_at" });

export const EnquiryModel: Model<EnquiryRecord> =
  (mongoose.models.Enquiry as Model<EnquiryRecord> | undefined) ??
  mongoose.model<EnquiryRecord>("Enquiry", enquirySchema, "enquiries");
