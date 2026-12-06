import { errorResponse, publicApiErrorResponse, successResponse } from "../../../../../lib/api/responses";
import { getPublicBlogPost } from "../../../../../modules/blog/services/public-blog.service";

export const dynamic = "force-dynamic";
type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: RouteContext): Promise<Response> {
  const { slug } = await context.params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return errorResponse(400, "VALIDATION_ERROR", "Blog slug is invalid.");
  try {
    const item = await getPublicBlogPost(slug);
    return item ? successResponse(item) : errorResponse(404, "NOT_FOUND", "Published article was not found.");
  } catch (error) {
    return publicApiErrorResponse(error, "blog post");
  }
}
