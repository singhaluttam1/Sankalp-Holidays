import { paginatedSuccessResponse, publicApiErrorResponse } from "../../../../lib/api/responses";
import { parsePublicDestinationListQuery } from "../../../../modules/destinations/schemas/public-query";
import { listPublishedDestinations } from "../../../../modules/destinations/services/destination.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  try {
    const filters = parsePublicDestinationListQuery(new URL(request.url).searchParams);
    const result = await listPublishedDestinations(filters);
    return paginatedSuccessResponse(result.data, result.pagination);
  } catch (error) {
    return publicApiErrorResponse(error, "destinations");
  }
}
