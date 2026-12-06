import { errorResponse } from "./responses";

export function adminMutationError(error: unknown, label: string): Response {
  if (error instanceof RangeError) {
    return errorResponse(400, "VALIDATION_ERROR", error.message);
  }
  if (error instanceof SyntaxError) return errorResponse(400, "VALIDATION_ERROR", "Request body must be valid JSON.");
  if (error instanceof Error && error.name === "ValidationError") return errorResponse(400, "VALIDATION_ERROR", "One or more fields failed validation.");
  if (error && typeof error === "object" && "code" in error && error.code === 11000) {
    return errorResponse(409, "CONFLICT", "A record with that slug already exists.");
  }
  const errorName = error instanceof Error ? error.name : "UnknownError";
  console.error(`[Admin API] ${label} failed (${errorName}).`);
  return errorResponse(503, "SERVICE_UNAVAILABLE", "The admin service is temporarily unavailable.");
}

export function publicSubmissionError(error: unknown, label: string): Response {
  if (error instanceof RangeError) return errorResponse(400, "VALIDATION_ERROR", error.message);
  if (error instanceof SyntaxError) return errorResponse(400, "VALIDATION_ERROR", "Request body must be valid JSON.");
  if (error instanceof Error && error.name === "ValidationError") return errorResponse(400, "VALIDATION_ERROR", "One or more fields failed validation.");
  const errorName = error instanceof Error ? error.name : "UnknownError";
  console.error(`[Public API] ${label} failed (${errorName}).`);
  return errorResponse(503, "SERVICE_UNAVAILABLE", "Your request could not be saved right now. Please try again later.");
}

export function parseAdminPagination(url: URL) {
  const rawPage = Number(url.searchParams.get("page") ?? 1);
  const rawLimit = Number(url.searchParams.get("limit") ?? 12);
  if (!Number.isSafeInteger(rawPage) || rawPage < 1) throw new RangeError("page must be a positive whole number.");
  if (!Number.isSafeInteger(rawLimit) || rawLimit < 1 || rawLimit > 50) throw new RangeError("limit must be between 1 and 50.");
  return { page: rawPage, limit: rawLimit };
}
