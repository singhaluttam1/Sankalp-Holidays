import type { ImageReference, PublicImageReference } from "../../modules/destinations/types/destination";

/** Remove provider-specific storage identifiers before data reaches the public UI. */
export function toPublicImageReference(image: ImageReference): PublicImageReference {
  return {
    ...(image.url ? { url: image.url } : {}),
    altText: image.altText,
    ...(image.caption ? { caption: image.caption } : {}),
    sortOrder: image.sortOrder,
  };
}
