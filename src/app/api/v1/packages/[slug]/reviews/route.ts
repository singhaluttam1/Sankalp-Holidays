import { errorResponse, paginatedSuccessResponse, publicApiErrorResponse } from "../../../../../../lib/api/responses";
import { listPublicPackageReviews } from "../../../../../../modules/reviews/services/public-review.service";

export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: Request, context: RouteContext): Promise<Response> {
  const { slug: packageId } = await context.params;
  const url = new URL(request.url); const page = Number(url.searchParams.get("page") ?? 1); const limit = Number(url.searchParams.get("limit") ?? 12);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) return errorResponse(400, "VALIDATION_ERROR", "Use page >= 1 and limit from 1 to 50.");
  try {
    const result = await listPublicPackageReviews(packageId, { page, limit });
    if (!result) return errorResponse(404, "NOT_FOUND", "Published package was not found.");
    return paginatedSuccessResponse(result.items, { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) });
  } catch (error) { return publicApiErrorResponse(error, "package reviews"); }
}
