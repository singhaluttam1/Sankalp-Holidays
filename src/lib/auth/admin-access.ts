import { notFound, redirect } from "next/navigation";
import { getCurrentAdmin, type CurrentAdmin } from "./current-admin";
import { hasAdminPermission, type AdminPermission } from "./permissions";
import { errorResponse } from "../api/responses";

export type AdminApiAccess = { admin: CurrentAdmin; response?: never } | { admin?: never; response: Response };

export async function authorizeAdminApi(permission: AdminPermission): Promise<AdminApiAccess> {
  let admin: CurrentAdmin | null;
  try {
    admin = await getCurrentAdmin();
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Admin API] Session check failed (${errorName}).`);
    return { response: errorResponse(503, "SERVICE_UNAVAILABLE", "Admin access is temporarily unavailable.") };
  }

  if (!admin) return { response: errorResponse(401, "UNAUTHENTICATED", "Sign in to access this resource.") };
  if (!hasAdminPermission(admin.role, permission)) {
    return { response: errorResponse(403, "FORBIDDEN", "You do not have permission to access this resource.") };
  }
  return { admin };
}

export async function requireAdminPagePermission(permission: AdminPermission): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/sign-in");
  if (!hasAdminPermission(admin.role, permission)) notFound();
  return admin;
}
