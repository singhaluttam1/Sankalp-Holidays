import mongoose, { Schema, type Model, type Types } from "mongoose";

export type AdminAuditLogRecord = {
  adminUserId: Types.ObjectId;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  createdAt?: Date;
};

export const adminAuditLogSchema = new Schema<AdminAuditLogRecord>({
  adminUserId: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true },
  action: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
  entityType: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
  entityId: { type: String, trim: true, maxlength: 80 },
  summary: { type: String, required: true, trim: true, minlength: 1, maxlength: 500 },
}, { collection: "admin_audit_logs", timestamps: { createdAt: true, updatedAt: false }, strict: "throw", autoCreate: false, autoIndex: false, minimize: false });

adminAuditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 }, { name: "admin_audit_entity_created_at" });
adminAuditLogSchema.index({ createdAt: -1 }, { name: "admin_audit_created_at" });

export const AdminAuditLogModel: Model<AdminAuditLogRecord> =
  (mongoose.models.AdminAuditLog as Model<AdminAuditLogRecord> | undefined) ??
  mongoose.model<AdminAuditLogRecord>("AdminAuditLog", adminAuditLogSchema, "admin_audit_logs");
