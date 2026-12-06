import type { Types } from "mongoose";

export const ADMIN_ROLES = [
  "super_admin",
  "admin",
  "content_manager",
  "enquiry_manager",
  "reviewer",
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export type AdminUserRecord = {
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
};

export type AdminUserRecordWithId = AdminUserRecord & {
  _id: Types.ObjectId;
};

export function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === "string" && ADMIN_ROLES.includes(value as AdminRole);
}
