import {
  RequestValidationError,
  type ValidationIssue,
} from "@/lib/validation/public-query";

export type PageSearchParams = Record<string, string | string[] | undefined>;

export function toURLSearchParams(values: PageSearchParams): URLSearchParams {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(values)) {
    if (typeof value === "string") params.append(key, value);
    else if (Array.isArray(value)) {
      for (const item of value) params.append(key, item);
    }
  }

  return params;
}

export function parseCatalogQuery<T>(
  params: URLSearchParams,
  parse: (value: URLSearchParams) => T,
  fallbackParams = new URLSearchParams(),
): { value: T; issues: ValidationIssue[] } {
  try {
    return { value: parse(params), issues: [] };
  } catch (error) {
    if (!(error instanceof RequestValidationError)) throw error;
    return { value: parse(fallbackParams), issues: error.issues };
  }
}

export function firstSearchValue(params: URLSearchParams, key: string): string | undefined {
  return params.get(key) ?? undefined;
}

export function formatRegionLabel(region: string): string {
  return region
    .split("_")
    .map((part) => part.charAt(0).toLocaleUpperCase("en-IN") + part.slice(1))
    .join(" ");
}
