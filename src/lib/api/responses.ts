import { RequestValidationError } from "../validation/public-query";

export type PaginationMetadata = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export function successResponse<T>(data: T, status = 200): Response {
  return Response.json({ success: true, data }, { status });
}

export function paginatedSuccessResponse<T>(
  data: T[],
  pagination: PaginationMetadata,
): Response {
  return Response.json({ success: true, data, pagination });
}

export function errorResponse(
  status: number,
  code: string,
  message: string,
  details?: unknown,
): Response {
  return Response.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details === undefined ? {} : { details }),
      },
    },
    { status },
  );
}

/** Return safe errors to callers without leaking database errors or connection details. */
export function publicApiErrorResponse(error: unknown, resourceName: string): Response {
  if (error instanceof RequestValidationError) {
    return errorResponse(400, "VALIDATION_ERROR", error.message, error.issues);
  }

  const errorName = error instanceof Error ? error.name : "UnknownError";
  console.error(`[Public API] ${resourceName} request failed (${errorName}).`);

  return errorResponse(
    500,
    "INTERNAL_ERROR",
    `Unable to load ${resourceName}. Please try again later.`,
  );
}
