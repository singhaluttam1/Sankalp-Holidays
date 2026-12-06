import { errorResponse, successResponse } from "../../../../lib/api/responses";
import { publicSubmissionError } from "../../../../lib/api/admin-error";
import { createPublicReview } from "../../../../modules/reviews/services/public-review.service";
import { allowPublicEnquirySubmission } from "../../../../modules/enquiries/services/public-rate-limit.service";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<Response> {
  const key = request.headers.get("x-real-ip")?.trim() || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown-client";
  if (!allowPublicEnquirySubmission(`${key}:review`)) return errorResponse(429, "RATE_LIMITED", "Too many review submissions from this connection. Please try again later.");
  try {
    return successResponse(await createPublicReview(await request.json()), 201);
  } catch (error) {
    return publicSubmissionError(error, "review submission");
  }
}
