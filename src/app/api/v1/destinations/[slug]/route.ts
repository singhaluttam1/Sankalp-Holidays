import { errorResponse, publicApiErrorResponse, successResponse } from "../../../../../lib/api/responses";
import { parsePublicSlug } from "../../../../../lib/validation/public-query";
import { getPublishedDestinationBySlug } from "../../../../../modules/destinations/services/destination.service";

export const dynamic = "force-dynamic";

type DestinationRouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(
  _request: Request,
  context: DestinationRouteContext,
): Promise<Response> {
  try {
    const { slug: unvalidatedSlug } = await context.params;
    const slug = parsePublicSlug(unvalidatedSlug);
    const destination = await getPublishedDestinationBySlug(slug);

    if (!destination) {
      return errorResponse(404, "NOT_FOUND", "Destination not found.");
    }

    return successResponse(destination);
  } catch (error) {
    return publicApiErrorResponse(error, "destination");
  }
}
