import mongoose, { Schema, type Model } from "mongoose";
import { ADMIN_ROLES, type AdminUserRecord } from "../types/admin-user";

export const adminUserSchema = new Schema<AdminUserRecord>(
  {
    name: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false, maxlength: 256 },
    role: { type: String, required: true, enum: ADMIN_ROLES },
    isActive: { type: Boolean, required: true, default: true },
    lastLoginAt: { type: Date },
  },
  {
    collection: "admin_users",
    timestamps: true,
    strict: "throw",
    autoCreate: false,
    autoIndex: false,
    minimize: false,
  },
);

adminUserSchema.index({ email: 1 }, { unique: true, name: "admin_users_email_unique" });

export const AdminUserModel: Model<AdminUserRecord> =
  (mongoose.models.AdminUser as Model<AdminUserRecord> | undefined) ??
  mongoose.model<AdminUserRecord>("AdminUser", adminUserSchema, "admin_users");
