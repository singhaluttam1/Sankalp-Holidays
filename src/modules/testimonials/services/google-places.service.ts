import "server-only";

const GOOGLE_PLACES_BASE_URL = "https://places.googleapis.com/v1";
const PLACE_DETAILS_FIELD_MASK = [
  "id",
  "displayName",
  "googleMapsUri",
  "rating",
  "userRatingCount",
  "reviews.rating",
  "reviews.text",
  "reviews.originalText",
  "reviews.relativePublishTimeDescription",
  "reviews.publishTime",
  "reviews.authorAttribution",
  "reviews.googleMapsUri",
  "reviews.flagContentUri",
  "photos.name",
  "photos.authorAttributions",
  "photos.googleMapsUri",
  "photos.flagContentUri",
].join(",");

type UnknownRecord = Record<string, unknown>;

export type GooglePlacesAuthor = {
  name?: string;
  profileUrl?: string;
  photoUrl?: string;
};

export type GooglePlacesReview = {
  rating: number;
  text?: string;
  languageCode?: string;
  originalLanguageCode?: string;
  translated: boolean;
  publishedAt?: string;
  relativePublishTime?: string;
  author: GooglePlacesAuthor;
  sourceUrl: string;
  reportUrl?: string;
};

export type GooglePlacesPhoto = {
  resourceName: string;
  authors: GooglePlacesAuthor[];
  sourceUrl: string;
  reportUrl?: string;
};

export type GooglePlacesProfile = {
  name?: string;
  rating?: number;
  reviewCount?: number;
  sourceUrl: string;
  reviews: GooglePlacesReview[];
  photos: GooglePlacesPhoto[];
};

export type GooglePlacesConfig = {
  apiKey: string;
  placeId: string;
};

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function readLocalizedText(value: unknown): { text?: string; languageCode?: string } {
  if (!isRecord(value)) return {};
  return {
    text: readString(value.text),
    languageCode: readString(value.languageCode),
  };
}

function safeGoogleMapsUrl(value: unknown): string | undefined {
  const source = readString(value);
  if (!source) return undefined;
  try {
    const url = new URL(source);
    if (url.protocol !== "https:") return undefined;
    if (
      url.hostname !== "google.com" &&
      !url.hostname.endsWith(".google.com") &&
      url.hostname !== "maps.app.goo.gl"
    ) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function safeGoogleImageUrl(value: unknown): string | undefined {
  const source = readString(value);
  if (!source) return undefined;
  try {
    const url = new URL(source.startsWith("//") ? `https:${source}` : source);
    if (url.protocol !== "https:") return undefined;
    if (url.hostname !== "googleusercontent.com" && !url.hostname.endsWith(".googleusercontent.com")) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function parseAuthor(value: unknown): GooglePlacesAuthor {
  if (!isRecord(value)) return {};
  return {
    name: readString(value.displayName),
    profileUrl: safeGoogleMapsUrl(value.uri),
    photoUrl: safeGoogleImageUrl(value.photoUri),
  };
}

function parseReviews(value: unknown): GooglePlacesReview[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.rating !== "number" || entry.rating < 1 || entry.rating > 5) return [];
    const sourceUrl = safeGoogleMapsUrl(entry.googleMapsUri);
    if (!sourceUrl) return [];
    const text = readLocalizedText(entry.text);
    const originalText = readLocalizedText(entry.originalText);
    const publishedAt = readString(entry.publishTime);
    return [{
      rating: entry.rating,
      ...(text.text ? { text: text.text } : {}),
      ...(text.languageCode ? { languageCode: text.languageCode } : {}),
      ...(originalText.languageCode ? { originalLanguageCode: originalText.languageCode } : {}),
      translated: Boolean(text.languageCode && originalText.languageCode && text.languageCode !== originalText.languageCode),
      ...(publishedAt && !Number.isNaN(Date.parse(publishedAt)) ? { publishedAt } : {}),
      ...(readString(entry.relativePublishTimeDescription) ? { relativePublishTime: readString(entry.relativePublishTimeDescription) } : {}),
      author: parseAuthor(entry.authorAttribution),
      sourceUrl,
      ...(safeGoogleMapsUrl(entry.flagContentUri) ? { reportUrl: safeGoogleMapsUrl(entry.flagContentUri) } : {}),
    } satisfies GooglePlacesReview];
  }).slice(0, 5);
}

function parsePhotos(value: unknown, placeId: string): GooglePlacesPhoto[] {
  if (!Array.isArray(value)) return [];
  const expectedPrefix = `places/${placeId}/photos/`;
  return value.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const resourceName = readString(entry.name);
    const sourceUrl = safeGoogleMapsUrl(entry.googleMapsUri);
    if (!resourceName || !resourceName.startsWith(expectedPrefix) || !sourceUrl) return [];
    return [{
      resourceName,
      authors: Array.isArray(entry.authorAttributions) ? entry.authorAttributions.map(parseAuthor).filter((author) => author.name || author.profileUrl || author.photoUrl) : [],
      sourceUrl,
      ...(safeGoogleMapsUrl(entry.flagContentUri) ? { reportUrl: safeGoogleMapsUrl(entry.flagContentUri) } : {}),
    } satisfies GooglePlacesPhoto];
  }).slice(0, 10);
}

export function getGooglePlacesConfig(): GooglePlacesConfig | null {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const placeId = process.env.GOOGLE_PLACE_ID?.trim();
  if (!apiKey || !placeId || !/^[A-Za-z0-9_-]+$/.test(placeId)) return null;
  return { apiKey, placeId };
}

export function isGooglePhotoResourceName(value: string, placeId: string): boolean {
  return value.startsWith(`places/${placeId}/photos/`) && /^places\/[A-Za-z0-9_-]+\/photos\/[A-Za-z0-9_-]+$/.test(value);
}

export function safeGooglePhotoUri(value: unknown): string | undefined {
  return safeGoogleImageUrl(value);
}

export async function getGooglePlacesProfile(): Promise<GooglePlacesProfile | null> {
  const config = getGooglePlacesConfig();
  if (!config) return null;

  try {
    const response = await fetch(`${GOOGLE_PLACES_BASE_URL}/places/${encodeURIComponent(config.placeId)}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "X-Goog-Api-Key": config.apiKey,
        "X-Goog-FieldMask": PLACE_DETAILS_FIELD_MASK,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) {
      console.error(`[Google Places] Place Details request failed (${response.status}).`);
      return null;
    }
    const payload: unknown = await response.json();
    if (!isRecord(payload) || payload.id !== config.placeId) {
      console.error("[Google Places] Place Details returned an unexpected place.");
      return null;
    }

    const sourceUrl = safeGoogleMapsUrl(payload.googleMapsUri);
    if (!sourceUrl) {
      console.error("[Google Places] Place Details returned no valid Google Maps source link.");
      return null;
    }
    const rating = typeof payload.rating === "number" && payload.rating >= 0 && payload.rating <= 5 ? payload.rating : undefined;
    const reviewCount = typeof payload.userRatingCount === "number" && Number.isSafeInteger(payload.userRatingCount) && payload.userRatingCount >= 0 ? payload.userRatingCount : undefined;
    return {
      ...(readString(isRecord(payload.displayName) ? payload.displayName.text : undefined) ? { name: readString(isRecord(payload.displayName) ? payload.displayName.text : undefined) } : {}),
      ...(rating !== undefined ? { rating } : {}),
      ...(reviewCount !== undefined ? { reviewCount } : {}),
      sourceUrl,
      reviews: parseReviews(payload.reviews),
      photos: parsePhotos(payload.photos, config.placeId),
    };
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Google Places] Place Details request failed (${errorName}).`);
    return null;
  }
}

export async function getGooglePlacePhotoUri(resourceName: string): Promise<string | undefined> {
  const config = getGooglePlacesConfig();
  if (!config || !isGooglePhotoResourceName(resourceName, config.placeId)) return undefined;

  try {
    const url = new URL(`${GOOGLE_PLACES_BASE_URL}/${resourceName}/media`);
    url.searchParams.set("maxWidthPx", "1000");
    url.searchParams.set("skipHttpRedirect", "true");
    url.searchParams.set("key", config.apiKey);
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
    if (!response.ok) {
      console.error(`[Google Places] Photo request failed (${response.status}).`);
      return undefined;
    }
    const payload: unknown = await response.json();
    const photoUri = safeGooglePhotoUri(isRecord(payload) ? payload.photoUri : undefined);
    if (!photoUri) console.error("[Google Places] Photo request returned an invalid image URI.");
    return photoUri;
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Google Places] Photo request failed (${errorName}).`);
    return undefined;
  }
}
