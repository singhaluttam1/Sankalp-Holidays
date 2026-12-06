import { adminMutationError } from "../../../../../../lib/api/admin-error";
import { errorResponse, successResponse } from "../../../../../../lib/api/responses";
import { authorizeAdminApi } from "../../../../../../lib/auth/admin-access";
import { archiveAdminContent, getAdminContent, parseAdminContentResource, saveAdminContent } from "../../../../../../modules/admin/services/admin-content.service";
import { getAdminEnquiry, getAdminReview, isPrivateReviewContactAllowed, updateAdminEnquiry } from "../../../../../../modules/admin/services/admin-workflows.service";

export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ resource: string; id: string }> };

export async function GET(_request: Request, context: RouteContext): Promise<Response> {
  const { resource, id } = await context.params;
  const permission = resource === "enquiries" ? "enquiries:manage" : resource === "reviews" ? "reviews:moderate" : "content:manage";
  const access = await authorizeAdminApi(permission);
  if (access.response) return access.response;
  try {
    let item: unknown;
    if (resource === "enquiries") item = await getAdminEnquiry(id);
    else if (resource === "reviews") item = await getAdminReview(id, isPrivateReviewContactAllowed(access.admin.role));
    else {
      const contentResource = parseAdminContentResource(resource);
      if (!contentResource) return errorResponse(404, "NOT_FOUND", "Admin resource was not found.");
      item = await getAdminContent(contentResource, id);
    }
    return item ? successResponse(item) : errorResponse(404, "NOT_FOUND", "Record was not found.");
  } catch (error) {
    return adminMutationError(error, `${resource} detail`);
  }
}

export async function PATCH(request: Request, context: RouteContext): Promise<Response> {
  const { resource, id } = await context.params;
  const permission = resource === "enquiries" ? "enquiries:manage" : resource === "reviews" ? "reviews:moderate" : "content:manage";
  const access = await authorizeAdminApi(permission);
  if (access.response) return access.response;
  try {
    const payload: unknown = await request.json();
    if (resource === "enquiries") {
      const item = await updateAdminEnquiry(id, payload, access.admin);
      return item ? successResponse(item) : errorResponse(404, "NOT_FOUND", "Enquiry was not found.");
    }
    if (resource === "reviews") return errorResponse(405, "METHOD_NOT_ALLOWED", "Use the review moderation, verification, featured, or notes endpoint.");
    const contentResource = parseAdminContentResource(resource);
    if (!contentResource) return errorResponse(404, "NOT_FOUND", "Admin resource was not found.");
    return successResponse(await saveAdminContent(contentResource, payload, access.admin, id));
  } catch (error) {
    return adminMutationError(error, `${resource} update`);
  }
}

export async function DELETE(_request: Request, context: RouteContext): Promise<Response> {
  const { resource, id } = await context.params;
  const access = await authorizeAdminApi("content:manage");
  if (access.response) return access.response;
  const contentResource = parseAdminContentResource(resource);
  if (!contentResource) return errorResponse(404, "NOT_FOUND", "Admin resource was not found.");
  try {
    const item = await archiveAdminContent(contentResource, id, access.admin);
    return item ? successResponse(item) : errorResponse(404, "NOT_FOUND", "Record was not found.");
  } catch (error) {
    return adminMutationError(error, `${resource} archive`);
  }
}
