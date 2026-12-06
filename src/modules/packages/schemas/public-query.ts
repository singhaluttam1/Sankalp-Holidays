import {
  parsePagination,
  parsePublicSlug,
  readSingleQueryValue,
  RequestValidationError,
  throwIfInvalidQuery,
  type PaginationQuery,
  type ValidationIssue,
} from "../../../lib/validation/public-query";
import { rupeesToPaise } from "./money";
import {
  PACKAGE_CATEGORIES,
  PACKAGE_SORT_OPTIONS,
  type PackageCategory,
  type PackageSort,
} from "../types/package";

export type PublicPackageListQuery = PaginationQuery & {
  category?: PackageCategory;
  destinationSlug?: string;
  minPricePaise?: number;
  maxPricePaise?: number;
  sort: PackageSort;
};

function readPriceBound(
  value: string | undefined,
  field: "minPrice" | "maxPrice",
  issues: ValidationIssue[],
): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  try {
    return rupeesToPaise(value);
  } catch (error) {
    issues.push({
      field,
      message: error instanceof RangeError ? error.message : "Must be a valid non-negative INR amount.",
    });
    return undefined;
  }
}

export function parsePublicPackageListQuery(params: URLSearchParams): PublicPackageListQuery {
  const issues: ValidationIssue[] = [];
  const pagination = parsePagination(params, issues);
  const categoryValue = readSingleQueryValue(params, "category", issues);
  const destinationValue = readSingleQueryValue(params, "destination", issues);
  const minPriceValue = readSingleQueryValue(params, "minPrice", issues);
  const maxPriceValue = readSingleQueryValue(params, "maxPrice", issues);
  const sortValue = readSingleQueryValue(params, "sort", issues);
  let category: PackageCategory | undefined;
  let destinationSlug: string | undefined;
  let sort: PackageSort = "featured";

  if (categoryValue) {
    if (PACKAGE_CATEGORIES.includes(categoryValue as PackageCategory)) {
      category = categoryValue as PackageCategory;
    } else {
      issues.push({ field: "category", message: "Must be a supported package category." });
    }
  }

  if (destinationValue) {
    try {
      destinationSlug = parsePublicSlug(destinationValue, "destination");
    } catch (error) {
      if (error instanceof RequestValidationError) {
        issues.push(...error.issues);
      } else {
        issues.push({ field: "destination", message: "Must be a valid destination slug." });
      }
    }
  }

  if (sortValue) {
    if (PACKAGE_SORT_OPTIONS.includes(sortValue as PackageSort)) {
      sort = sortValue as PackageSort;
    } else {
      issues.push({ field: "sort", message: "Must be featured, newest, price_asc, or price_desc." });
    }
  }

  const minPricePaise = readPriceBound(minPriceValue, "minPrice", issues);
  const maxPricePaise = readPriceBound(maxPriceValue, "maxPrice", issues);

  if (
    minPricePaise !== undefined &&
    maxPricePaise !== undefined &&
    minPricePaise > maxPricePaise
  ) {
    issues.push({ field: "minPrice", message: "Cannot be greater than maxPrice." });
  }

  throwIfInvalidQuery(issues);

  return {
    ...pagination,
    sort,
    ...(category ? { category } : {}),
    ...(destinationSlug ? { destinationSlug } : {}),
    ...(minPricePaise !== undefined ? { minPricePaise } : {}),
    ...(maxPricePaise !== undefined ? { maxPricePaise } : {}),
  };
}
