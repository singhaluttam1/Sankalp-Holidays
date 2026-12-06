import { adminMutationError, parseAdminPagination } from "../../../../../lib/api/admin-error";
import { errorResponse, paginatedSuccessResponse, successResponse } from "../../../../../lib/api/responses";
import { authorizeAdminApi } from "../../../../../lib/auth/admin-access";
import { parseAdminContentResource, listAdminContent, saveAdminContent } from "../../../../../modules/admin/services/admin-content.service";
import { getAdminSiteSettings, listAdminAudit, listAdminEnquiries, listAdminReviews, isPrivateReviewContactAllowed } from "../../../../../modules/admin/services/admin-workflows.service";

export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ resource: string }> };

function paginated(items: unknown[], total: number, page: number, limit: number) {
  return paginatedSuccessResponse(items, { page, limit, total, totalPages: Math.ceil(total / limit) });
}

export async function GET(request: Request, context: RouteContext): Promise<Response> {
  const { resource } = await context.params;
  const permission = resource === "enquiries" ? "enquiries:manage"
    : resource === "reviews" ? "reviews:moderate"
      : resource === "settings" ? "settings:manage"
        : resource === "audit-logs" ? "audit:read" : "content:manage";
  const access = await authorizeAdminApi(permission);
  if (access.response) return access.response;
  try {
    if (resource === "settings") return successResponse(await getAdminSiteSettings());
    const url = new URL(request.url);
    const { page, limit } = parseAdminPagination(url);
    if (resource === "audit-logs") {
      const result = await listAdminAudit({ page, limit, entityType: url.searchParams.get("entityType") ?? undefined });
      return paginated(result.items, result.total, page, limit);
    }
    const query = { page, limit, q: url.searchParams.get("q") ?? undefined, status: url.searchParams.get("status") ?? undefined };
    if (resource === "enquiries") {
      const result = await listAdminEnquiries(query);
      return paginated(result.items, result.total, page, limit);
    }
    if (resource === "reviews") {
      const result = await listAdminReviews(query, isPrivateReviewContactAllowed(access.admin.role));
      return paginated(result.items, result.total, page, limit);
    }
    const contentResource = parseAdminContentResource(resource);
    if (!contentResource) return errorResponse(404, "NOT_FOUND", "Admin resource was not found.");
    const result = await listAdminContent(contentResource, query);
    return paginated(result.items, result.total, page, limit);
  } catch (error) {
    return adminMutationError(error, `${resource} list`);
  }
}

export async function POST(request: Request, context: RouteContext): Promise<Response> {
  const { resource } = await context.params;
  const access = await authorizeAdminApi("content:manage");
  if (access.response) return access.response;
  const contentResource = parseAdminContentResource(resource);
  if (!contentResource) return errorResponse(404, "NOT_FOUND", "Admin resource was not found.");
  try {
    const payload: unknown = await request.json();
    return successResponse(await saveAdminContent(contentResource, payload, access.admin), 201);
  } catch (error) {
    return adminMutationError(error, `${resource} create`);
  }
}

export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  const { resource } = await context.params;
  if (resource !== "settings") return errorResponse(405, "METHOD_NOT_ALLOWED", "Use the resource item endpoint to update a record.");
  const access = await authorizeAdminApi("settings:manage");
  if (access.response) return access.response;
  try {
    const { saveAdminSiteSettings } = await import("../../../../../modules/admin/services/admin-workflows.service");
    return successResponse(await saveAdminSiteSettings(await request.json(), access.admin));
  } catch (error) {
    return adminMutationError(error, "site settings update");
  }
}
