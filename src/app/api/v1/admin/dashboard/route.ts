import { errorResponse, successResponse } from "../../../../../lib/api/responses";
import { getCurrentAdmin } from "../../../../../lib/auth/current-admin";
import { hasAdminPermission } from "../../../../../lib/auth/permissions";
import { getAdminDashboardOverview } from "../../../../../modules/dashboard/services/dashboard.service";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return errorResponse(401, "UNAUTHENTICATED", "Sign in to access the admin dashboard.");
    }
    if (!hasAdminPermission(admin.role, "dashboard:read")) {
      return errorResponse(403, "FORBIDDEN", "You do not have access to the admin dashboard.");
    }

    return successResponse(await getAdminDashboardOverview());
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Admin API] Dashboard request failed (${errorName}).`);
    return errorResponse(503, "SERVICE_UNAVAILABLE", "The admin dashboard is temporarily unavailable.");
  }
}
