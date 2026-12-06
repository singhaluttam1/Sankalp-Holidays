import type { AdminRole } from "../../modules/auth/types/admin-user";

export const ADMIN_PERMISSIONS = [
  "dashboard:read",
  "content:manage",
  "enquiries:manage",
  "reviews:moderate",
  "settings:manage",
  "audit:read",
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<AdminRole, readonly AdminPermission[]> = {
  super_admin: ADMIN_PERMISSIONS,
  admin: [
    "dashboard:read",
    "content:manage",
    "enquiries:manage",
    "reviews:moderate",
    "settings:manage",
  ],
  content_manager: ["content:manage"],
  enquiry_manager: ["enquiries:manage"],
  reviewer: ["reviews:moderate"],
};

export function hasAdminPermission(role: AdminRole, permission: AdminPermission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}
