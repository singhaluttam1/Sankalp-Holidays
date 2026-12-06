import type { Types } from "mongoose";

export const DESTINATION_CATEGORIES = ["domestic", "international"] as const;
export type DestinationCategory = (typeof DESTINATION_CATEGORIES)[number];

export const DESTINATION_STATUSES = ["draft", "published", "archived"] as const;
export type DestinationStatus = (typeof DESTINATION_STATUSES)[number];

export type ImageReference = {
  url?: string;
  storageKey?: string;
  altText: string;
  caption?: string;
  sortOrder: number;
};

/** Image data safe to include in a public page or API response. */
export type PublicImageReference = Pick<
  ImageReference,
  "url" | "altText" | "caption" | "sortOrder"
>;

export type DestinationAttraction = {
  name: string;
  description?: string;
  image?: ImageReference;
};

export type DestinationPublicAttraction = Omit<DestinationAttraction, "image"> & {
  image?: PublicImageReference;
};

export type SeoMetadata = {
  title?: string;
  description?: string;
  canonicalPath?: string;
  indexable: boolean;
};

export type DestinationRecord = {
  name: string;
  slug: string;
  category: DestinationCategory;
  region: string;
  country: string;
  shortDescription: string;
  description?: string;
  attractions: DestinationAttraction[];
  bestTimeToVisit?: string;
  images: ImageReference[];
  relatedDestinationIds: Types.ObjectId[];
  seo?: SeoMetadata;
  status: DestinationStatus;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
};

export type DestinationPublicSummary = {
  id: string;
  name: string;
  slug: string;
  category: DestinationCategory;
  region: string;
  country: string;
  shortDescription: string;
  images: PublicImageReference[];
};

export type DestinationPublic = DestinationPublicSummary & {
  description?: string;
  attractions: DestinationPublicAttraction[];
  bestTimeToVisit?: string;
  seo?: SeoMetadata;
};
