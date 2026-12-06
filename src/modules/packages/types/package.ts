import type {
  DestinationPublicSummary,
  ImageReference,
  PublicImageReference,
  SeoMetadata,
} from "../../destinations/types/destination";
import type { Types } from "mongoose";

export const PACKAGE_CATEGORIES = [
  "domestic",
  "international",
  "pilgrimage",
  "north_east",
  "group",
] as const;
export type PackageCategory = (typeof PACKAGE_CATEGORIES)[number];

export const PACKAGE_STATUSES = ["draft", "published", "archived"] as const;
export type PackageStatus = (typeof PACKAGE_STATUSES)[number];

export const PACKAGE_SORT_OPTIONS = ["featured", "newest", "price_asc", "price_desc"] as const;
export type PackageSort = (typeof PACKAGE_SORT_OPTIONS)[number];

export type PackageDuration = {
  days: number;
  nights: number;
};

export type PackageImage = ImageReference & {
  isCover: boolean;
};

export type PackagePublicImage = PublicImageReference & {
  isCover: boolean;
};

export type PackageItineraryDay = {
  dayNumber: number;
  title: string;
  description: string;
  places: string[];
  meals: string[];
  accommodation?: string;
};

export type PackageDepartureDate = {
  startDate: Date;
  endDate?: Date;
};

export type PackageRecord = {
  title: string;
  slug: string;
  category: PackageCategory;
  destinationIds: Types.ObjectId[];
  summary?: string;
  description?: string;
  duration: PackageDuration;
  startLocation?: string;
  endLocation?: string;
  /** Integer INR paise. ₹10,000 is stored as 1,000,000. */
  priceFrom?: number;
  currency: "INR";
  pricingNote?: string;
  highlights: string[];
  itinerary: PackageItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  transportation?: string;
  accommodation?: string;
  departureDates: PackageDepartureDate[];
  images: PackageImage[];
  featured: boolean;
  status: PackageStatus;
  seo?: SeoMetadata;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
};

export type PackagePublicSummary = {
  id: string;
  title: string;
  slug: string;
  category: PackageCategory;
  summary?: string;
  duration: PackageDuration;
  startLocation?: string;
  endLocation?: string;
  /** Integer INR paise. ₹10,000 is returned as 1,000,000. */
  priceFrom?: number;
  currency: "INR";
  pricingNote?: string;
  images: PackagePublicImage[];
  featured: boolean;
  destinations: DestinationPublicSummary[];
};

export type PackagePublic = PackagePublicSummary & {
  description?: string;
  highlights: string[];
  itinerary: PackageItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  transportation?: string;
  accommodation?: string;
  departureDates: PackageDepartureDate[];
  seo?: SeoMetadata;
  relatedPackages: PackagePublicSummary[];
};
