import {
  parsePagination,
  readSingleQueryValue,
  throwIfInvalidQuery,
  type PaginationQuery,
  type ValidationIssue,
} from "../../../lib/validation/public-query";
import {
  DESTINATION_CATEGORIES,
  type DestinationCategory,
} from "../types/destination";

export type PublicDestinationListQuery = PaginationQuery & {
  category?: DestinationCategory;
  region?: string;
};

export function parsePublicDestinationListQuery(
  params: URLSearchParams,
): PublicDestinationListQuery {
  const issues: ValidationIssue[] = [];
  const pagination = parsePagination(params, issues);
  const categoryValue = readSingleQueryValue(params, "category", issues);
  const regionValue = readSingleQueryValue(params, "region", issues);
  let category: DestinationCategory | undefined;
  let region: string | undefined;

  if (categoryValue) {
    if (DESTINATION_CATEGORIES.includes(categoryValue as DestinationCategory)) {
      category = categoryValue as DestinationCategory;
    } else {
      issues.push({ field: "category", message: "Must be domestic or international." });
    }
  }

  if (regionValue) {
    if (
      /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/.test(regionValue) &&
      regionValue.length >= 2 &&
      regionValue.length <= 50
    ) {
      region = regionValue;
    } else {
      issues.push({ field: "region", message: "Must be a lowercase region key." });
    }
  }

  throwIfInvalidQuery(issues);
  return { ...pagination, ...(category ? { category } : {}), ...(region ? { region } : {}) };
}
