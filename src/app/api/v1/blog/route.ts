import { paginatedSuccessResponse, publicApiErrorResponse } from "../../../../lib/api/responses";
import { listPublicBlogPosts } from "../../../../modules/blog/services/public-blog.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") ?? 1);
  const limit = Number(url.searchParams.get("limit") ?? 12);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
    return Response.json({ success: false, error: { code: "VALIDATION_ERROR", message: "Use page >= 1 and limit from 1 to 50." } }, { status: 400 });
  }
  try {
    const result = await listPublicBlogPosts({ page, limit });
    return paginatedSuccessResponse(result.items, { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) });
  } catch (error) {
    return publicApiErrorResponse(error, "blog posts");
  }
}
