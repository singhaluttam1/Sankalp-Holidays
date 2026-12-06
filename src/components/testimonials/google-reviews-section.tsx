import type { GooglePlacesProfile } from "../../modules/testimonials/services/google-places.service";
import { company } from "../../config/site-content";

type GoogleReviewsSectionProps = { profile: GooglePlacesProfile | null };

function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <span aria-hidden="true" className="tracking-[0.12em] text-[#a57422]">
      {"★".repeat(filled)}{"☆".repeat(5 - filled)}
    </span>
  );
}

function GooglePhoto({ photo, index }: { photo: GooglePlacesProfile["photos"][number]; index: number }) {
  return (
    <article className="overflow-hidden rounded-xl border border-[#d2d8d4] bg-white">
      <a aria-label={`View photo ${index + 1} on Google Maps`} href={photo.sourceUrl} rel="noopener noreferrer" target="_blank">
        {/* Google photo URLs are intentionally served without Next image optimization or caching. */}
        <img
          alt="Photo shared on the Sankalp Holidays Google Maps profile"
          className="h-56 w-full object-cover"
          loading="lazy"
          src={`/api/v1/google-reviews/photos?name=${encodeURIComponent(photo.resourceName)}`}
        />
      </a>
      <div className="flex flex-col gap-2 p-4 text-xs text-[#59635e]">
        {photo.authors.length ? (
          <p>
            Photo by {photo.authors.map((author, authorIndex) => (
              <span key={`${author.name ?? "author"}-${authorIndex}`}>
                {authorIndex ? ", " : ""}
                {author.profileUrl ? <a className="underline underline-offset-2" href={author.profileUrl} rel="noopener noreferrer" target="_blank">{author.name ?? "Google Maps contributor"}</a> : author.name ?? "Google Maps contributor"}
              </span>
            ))}
          </p>
        ) : <p>Photo shared on Google Maps</p>}
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <a className="font-semibold text-[#294f42] underline underline-offset-2" href={photo.sourceUrl} rel="noopener noreferrer" target="_blank">View photo on Google Maps</a>
          {photo.reportUrl ? <a className="underline underline-offset-2" href={photo.reportUrl} rel="noopener noreferrer" target="_blank">Report photo</a> : null}
        </div>
      </div>
    </article>
  );
}

export function GoogleReviewsSection({ profile }: GoogleReviewsSectionProps) {
  const sourceUrl = profile?.sourceUrl ?? company.googleReviewsHref;
  return (
    <section aria-labelledby="google-reviews-heading" className="catalog-section pt-0">
      <div className="container-shell">
        <div className="rounded-2xl border border-[#d2d8d4] bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="whitespace-nowrap font-sans text-[12px] font-normal leading-4 tracking-normal text-[#5e5e5e]" translate="no">Google Maps</p>
              <h2 className="mt-2 font-display text-3xl text-[#171d1b]" id="google-reviews-heading">Google reviews and photos</h2>
              {profile?.name ? <p className="mt-2 text-sm text-[#59635e]">{profile.name}</p> : null}
              {profile?.rating !== undefined && profile.reviewCount !== undefined ? (
                <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-[#414845]">
                  <Stars rating={profile.rating} />
                  <span className="font-semibold">{profile.rating.toFixed(1)} / 5</span>
                  <span>from {new Intl.NumberFormat("en-IN").format(profile.reviewCount)} Google ratings</span>
                </div>
              ) : null}
            </div>
            <a className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#183f35] px-5 text-sm font-semibold text-white hover:bg-[#24584a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183f35]" href={sourceUrl} rel="noopener noreferrer" target="_blank">
              View Google profile <span aria-hidden="true">↗</span>
            </a>
          </div>

          {profile ? (
            <>
              {profile.reviews.length ? (
                <>
                  <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {profile.reviews.map((review) => (
                      <article className="flex flex-col rounded-xl border border-[#d2d8d4] bg-[#fbfcfb] p-5" key={review.sourceUrl}>
                        <div className="flex items-start gap-3">
                          {review.author.photoUrl ? <img alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" height="44" loading="lazy" src={review.author.photoUrl} width="44" /> : null}
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[#171d1b]">
                              {review.author.profileUrl ? <a className="underline decoration-[#aab7b0] underline-offset-2" href={review.author.profileUrl} rel="noopener noreferrer" target="_blank">{review.author.name ?? "Google Maps reviewer"}</a> : review.author.name ?? "Google Maps reviewer"}
                            </p>
                            {review.relativePublishTime ? <p className="mt-1 text-xs text-[#78817c]">{review.relativePublishTime}</p> : null}
                          </div>
                          <span aria-label={`${review.rating} out of 5 stars`} className="shrink-0 text-right text-sm font-semibold text-[#546252]">
                            <Stars rating={review.rating} /><span className="sr-only"> {review.rating} out of 5</span>
                          </span>
                        </div>
                        {review.text ? <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#414845]">{review.text}</p> : null}
                        {review.translated ? <p className="mt-2 text-xs text-[#78817c]">Translated by Google. <a className="underline underline-offset-2" href={review.sourceUrl} rel="noopener noreferrer" target="_blank">View the original on Google Maps</a></p> : null}
                        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-5 text-xs">
                          <a className="font-semibold text-[#294f42] underline underline-offset-2" href={review.sourceUrl} rel="noopener noreferrer" target="_blank">View this review on Google Maps</a>
                          {review.reportUrl ? <a className="text-[#59635e] underline underline-offset-2" href={review.reportUrl} rel="noopener noreferrer" target="_blank">Report review</a> : null}
                        </div>
                      </article>
                    ))}
                  </div>
                  <p className="mt-4 text-xs leading-5 text-[#78817c]">Google returns up to five reviews here, ordered by relevance. Reviews on Google are not individually verified by Google; Google removes fake content when it identifies it.</p>
                </>
              ) : <p className="mt-6 rounded-xl border border-dashed border-[#aab7b0] p-6 text-sm text-[#59635e]">No Google reviews are available through the Places API right now. You can view the profile for current reviews.</p>}

              {profile.photos.length ? (
                <div className="mt-10">
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl text-[#171d1b]">Photos from Google Maps</h3>
                      <p className="mt-1 text-sm text-[#59635e]">Photos appear with their available contributor credits and source links.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {profile.photos.map((photo, index) => <GooglePhoto index={index} key={photo.resourceName} photo={photo} />)}
                  </div>
                  <p className="mt-4 text-xs text-[#78817c]">Google can return up to ten photos for a place. Photo availability may change.</p>
                </div>
              ) : null}
            </>
          ) : (
            <p className="mt-5 max-w-2xl text-sm leading-6 text-[#59635e]">See the current reviews and photos shared on our Google Maps profile.</p>
          )}
        </div>
      </div>
    </section>
  );
}
