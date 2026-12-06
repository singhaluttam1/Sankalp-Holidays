import { publicSubmissionError } from "../../../../lib/api/admin-error";
import { successResponse, errorResponse } from "../../../../lib/api/responses";
import { createPublicEnquiry } from "../../../../modules/enquiries/services/public-enquiry.service";
import { allowPublicEnquirySubmission } from "../../../../modules/enquiries/services/public-rate-limit.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const clientKey = request.headers.get("x-real-ip")?.trim() || forwarded || "unknown-client";
  if (!allowPublicEnquirySubmission(clientKey)) return errorResponse(429, "RATE_LIMITED", "Too many enquiries from this connection. Please try again later.");
  try {
    const payload: unknown = await request.json();
    return successResponse(await createPublicEnquiry(payload), 201);
  } catch (error) {
    return publicSubmissionError(error, "enquiry submission");
  }
}
