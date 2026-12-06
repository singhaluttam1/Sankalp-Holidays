import { getGooglePlacePhotoUri, getGooglePlacesConfig, isGooglePhotoResourceName } from "../../../../../modules/testimonials/services/google-places.service";
import { allowPublicGooglePhotoRequest } from "../../../../../modules/enquiries/services/public-rate-limit.service";

export const dynamic = "force-dynamic";

function noStoreHeaders(): Headers {
  return new Headers({
    "Cache-Control": "no-store, max-age=0",
    Expires: "0",
    Pragma: "no-cache",
    "Referrer-Policy": "no-referrer",
  });
}

export async function GET(request: Request): Promise<Response> {
  const config = getGooglePlacesConfig();
  if (!config) return Response.json({ success: false, error: { code: "SERVICE_UNAVAILABLE", message: "Google photo service is not configured." } }, { status: 503, headers: noStoreHeaders() });

  const headers = new Headers(request.headers);
  const clientKey = headers.get("x-real-ip")?.trim() || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown-client";
  if (!allowPublicGooglePhotoRequest(clientKey)) {
    return Response.json({ success: false, error: { code: "RATE_LIMITED", message: "Too many photo requests. Please try again later." } }, { status: 429, headers: noStoreHeaders() });
  }

  const resourceName = new URL(request.url).searchParams.get("name")?.trim() ?? "";
  if (!isGooglePhotoResourceName(resourceName, config.placeId)) {
    return Response.json({ success: false, error: { code: "VALIDATION_ERROR", message: "The requested Google photo is invalid." } }, { status: 400, headers: noStoreHeaders() });
  }

  const photoUri = await getGooglePlacePhotoUri(resourceName);
  if (!photoUri) {
    return Response.json({ success: false, error: { code: "NOT_FOUND", message: "The Google photo is no longer available." } }, { status: 404, headers: noStoreHeaders() });
  }

  const responseHeaders = noStoreHeaders();
  responseHeaders.set("Location", photoUri);
  return new Response(null, { status: 302, headers: responseHeaders });
}
