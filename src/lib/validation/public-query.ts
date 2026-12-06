export type ValidationIssue = {
  field: string;
  message: string;
};

export class RequestValidationError extends Error {
  readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    super("The request contains invalid query parameters.");
    this.name = "RequestValidationError";
    this.issues = issues;
  }
}

export type PaginationQuery = {
  page: number;
  limit: number;
};

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;
export const MAX_PAGE_SIZE = 50;

export function readSingleQueryValue(
  params: URLSearchParams,
  field: string,
  issues: ValidationIssue[],
): string | undefined {
  const values = params.getAll(field);

  if (values.length > 1) {
    issues.push({ field, message: "Provide this parameter only once." });
    return undefined;
  }

  if (values.length === 0) {
    return undefined;
  }

  const value = values[0].trim();
  if (!value) {
    issues.push({ field, message: "Must not be empty." });
    return undefined;
  }

  return value;
}

export function parsePagination(
  params: URLSearchParams,
  issues: ValidationIssue[],
): PaginationQuery {
  const pageValue = readSingleQueryValue(params, "page", issues);
  const limitValue = readSingleQueryValue(params, "limit", issues);
  const page = parsePositiveInteger(pageValue, "page", issues, DEFAULT_PAGE);
  const limit = parsePositiveInteger(limitValue, "limit", issues, DEFAULT_LIMIT);

  if (limit > MAX_PAGE_SIZE) {
    issues.push({ field: "limit", message: `Must be ${MAX_PAGE_SIZE} or less.` });
  }

  return { page, limit };
}

export function parsePositiveInteger(
  value: string | undefined,
  field: string,
  issues: ValidationIssue[],
  fallback: number,
): number {
  if (value === undefined) {
    return fallback;
  }

  if (!/^[1-9]\d*$/.test(value)) {
    issues.push({ field, message: "Must be a positive whole number." });
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) {
    issues.push({ field, message: "Must be a safe whole number." });
    return fallback;
  }

  return parsed;
}

export function parsePublicSlug(value: string, field = "slug"): string {
  const slug = value.trim();

  if (slug.length < 1 || slug.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new RequestValidationError([
      {
        field,
        message: "Must be a lowercase slug containing letters, numbers, and single hyphens.",
      },
    ]);
  }

  return slug;
}

export function throwIfInvalidQuery(issues: ValidationIssue[]): void {
  if (issues.length > 0) {
    throw new RequestValidationError(issues);
  }
}
