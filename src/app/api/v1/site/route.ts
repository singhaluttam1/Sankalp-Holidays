import { publicApiErrorResponse, successResponse } from "../../../../lib/api/responses";
import { getPublicSiteSettings } from "../../../../modules/settings/services/public-site-settings.service";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try { return successResponse(await getPublicSiteSettings()); }
  catch (error) { return publicApiErrorResponse(error, "site settings"); }
}
