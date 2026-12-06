import { adminMutationError } from "../../../../../../../lib/api/admin-error";
import { errorResponse, successResponse } from "../../../../../../../lib/api/responses";
import { authorizeAdminApi } from "../../../../../../../lib/auth/admin-access";
import { changeAdminContentStatus, parseAdminContentResource } from "../../../../../../../modules/admin/services/admin-content.service";
import { updateAdminEnquiry, updateAdminReview } from "../../../../../../../modules/admin/services/admin-workflows.service";

export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ resource: string; id: string; action: string }> };

async function updateWorkflow(request: Request, context: RouteContext, method: "POST" | "PATCH"): Promise<Response> {
  const { resource, id, action } = await context.params;
  const permission = resource === "enquiries" ? "enquiries:manage" : resource === "reviews" ? "reviews:moderate" : "content:manage";
  const access = await authorizeAdminApi(permission);
  if (access.response) return access.response;
  try {
    const payload: unknown = action === "publish" && method === "POST" ? {} : await request.json();
    if (action === "notes" && method === "POST" && resource === "enquiries") {
      const item = await updateAdminEnquiry(id, payload, access.admin);
      return item ? successResponse(item) : errorResponse(404, "NOT_FOUND", "Enquiry was not found.");
    }
    if (resource === "reviews" && method === "PATCH" && ["moderation", "verification", "featured"].includes(action)) {
      const body = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
      const normalized = action === "moderation" ? { action: "moderate", status: body.status }
        : action === "verification" ? { action: "verify", verified: body.verified }
          : { action: "feature", featured: body.featured };
      const item = await updateAdminReview(id, normalized, access.admin);
      return item ? successResponse(item) : errorResponse(404, "NOT_FOUND", "Review was not found.");
    }
    if (action === "notes" && method === "POST" && resource === "reviews") {
      const body = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
      const item = await updateAdminReview(id, { action: "note", note: body.note }, access.admin);
      return item ? successResponse(item) : errorResponse(404, "NOT_FOUND", "Review was not found.");
    }
    if (action === "publish" && method === "POST" && (resource === "packages" || resource === "destinations")) {
      const contentResource = parseAdminContentResource(resource);
      if (!contentResource) return errorResponse(404, "NOT_FOUND", "Admin resource was not found.");
      const item = await changeAdminContentStatus(contentResource, id, "published", access.admin);
      return item ? successResponse(item) : errorResponse(404, "NOT_FOUND", "Record was not found.");
    }
    return errorResponse(404, "NOT_FOUND", "Admin action was not found.");
  } catch (error) {
    return adminMutationError(error, `${resource} ${action}`);
  }
}

export async function POST(request: Request, context: RouteContext): Promise<Response> {
  return updateWorkflow(request, context, "POST");
}

export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  return updateWorkflow(request, context, "PATCH");
}
