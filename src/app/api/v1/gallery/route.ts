import { publicApiErrorResponse, successResponse } from "../../../../lib/api/responses";
import { listPublicGalleryItems } from "../../../../modules/gallery/services/public-gallery.service";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    return successResponse(await listPublicGalleryItems());
  } catch (error) {
    return publicApiErrorResponse(error, "gallery");
  }
}
