const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const GOOGLE_WINDOW_MS = 10 * 60 * 1000;
const MAX_GOOGLE_PROFILE_REQUESTS = 30;
const MAX_GOOGLE_PHOTO_REQUESTS = 30;
const requests = new Map<string, { start: number; count: number; windowMs: number }>();

function allowRequest(clientKey: string, maxRequests: number, windowMs: number, now: number): boolean {
  if (requests.size > 10_000) {
    for (const [key, entry] of requests) if (now - entry.start >= entry.windowMs) requests.delete(key);
  }
  const current = requests.get(clientKey);
  if (!current || now - current.start >= windowMs) {
    requests.set(clientKey, { start: now, count: 1, windowMs });
    return true;
  }
  if (current.count >= maxRequests) return false;
  current.count += 1;
  return true;
}

/** Process-local submission throttle; use an edge or shared store for multi-instance production deployments. */
export function allowPublicEnquirySubmission(clientKey: string, now = Date.now()): boolean {
  return allowRequest(clientKey, MAX_REQUESTS, WINDOW_MS, now);
}

/** Process-local caps for billable live Google Places calls; configure cloud quotas as well in production. */
export function allowPublicGoogleProfileRequest(clientKey: string, now = Date.now()): boolean {
  return allowRequest(`${clientKey}:google-profile`, MAX_GOOGLE_PROFILE_REQUESTS, GOOGLE_WINDOW_MS, now);
}

export function allowPublicGooglePhotoRequest(clientKey: string, now = Date.now()): boolean {
  return allowRequest(`${clientKey}:google-photo`, MAX_GOOGLE_PHOTO_REQUESTS, GOOGLE_WINDOW_MS, now);
}
