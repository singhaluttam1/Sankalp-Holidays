import { errorResponse, publicApiErrorResponse, successResponse } from "../../../../../lib/api/responses";
import { parsePublicSlug } from "../../../../../lib/validation/public-query";
import { getPublishedPackageBySlug } from "../../../../../modules/packages/services/package.service";

export const dynamic = "force-dynamic";

type PackageRouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: PackageRouteContext): Promise<Response> {
  try {
    const { slug: unvalidatedSlug } = await context.params;
    const slug = parsePublicSlug(unvalidatedSlug);
    const packageRecord = await getPublishedPackageBySlug(slug);

    if (!packageRecord) {
      return errorResponse(404, "NOT_FOUND", "Package not found.");
    }

    return successResponse(packageRecord);
  } catch (error) {
    return publicApiErrorResponse(error, "package");
  }
}
