import { publicApiErrorResponse } from "../../../../lib/api/responses";
import { successResponse } from "../../../../lib/api/responses";
import { listPublicOffers } from "../../../../modules/offers/services/public-offer.service";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    return successResponse(await listPublicOffers());
  } catch (error) {
    return publicApiErrorResponse(error, "offers");
  }
}
