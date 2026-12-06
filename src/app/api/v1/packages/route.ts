import { paginatedSuccessResponse, publicApiErrorResponse } from "../../../../lib/api/responses";
import { parsePublicPackageListQuery } from "../../../../modules/packages/schemas/public-query";
import { listPublishedPackages } from "../../../../modules/packages/services/package.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  try {
    const filters = parsePublicPackageListQuery(new URL(request.url).searchParams);
    const result = await listPublishedPackages(filters);
    return paginatedSuccessResponse(result.data, result.pagination);
  } catch (error) {
    return publicApiErrorResponse(error, "packages");
  }
}
