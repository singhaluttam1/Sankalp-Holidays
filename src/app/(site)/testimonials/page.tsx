import Link from "next/link";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { GoogleReviewsSection } from "../../../components/testimonials/google-reviews-section";
import { listPublicTestimonials } from "../../../modules/reviews/services/public-review.service";
import { getGooglePlacesProfile } from "../../../modules/testimonials/services/google-places.service";
import { allowPublicGoogleProfileRequest } from "../../../modules/enquiries/services/public-rate-limit.service";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Traveller Testimonials", description: "Admin-approved traveller reviews and live Google reviews for Sankalp Holidays, when available.", alternates: { canonical: "/testimonials" } };
type PageProps = { searchParams: Promise<{ page?: string }> };

export default async function TestimonialsPage({ searchParams }: PageProps) {
  const query = await searchParams; const candidate = Number(query.page ?? 1); const page = Number.isSafeInteger(candidate) && candidate > 0 ? candidate : 1;
  const requestHeaders = await headers();
  const clientKey = requestHeaders.get("x-real-ip")?.trim() || requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown-client";
  const loadGoogleProfile = allowPublicGoogleProfileRequest(clientKey) ? getGooglePlacesProfile() : Promise.resolve(null);
  const [result, googleProfile] = await Promise.all([
    listPublicTestimonials({ page, limit: 12 }),
    loadGoogleProfile,
  ]);
  const totalPages = Math.max(1, Math.ceil(result.total / 12));
  return (
    <main className="catalog-page" id="main-content">
      <section className="catalog-section">
        <div className="container-shell">
          <p className="eyebrow">Traveller stories</p>
          <h1 className="mt-3 font-display text-5xl text-ink sm:text-6xl">Testimonials</h1>
          <p className="section-description mt-4">Approved reviews shared by travellers about their Sankalp Holidays journeys.</p>
        </div>
      </section>

      <GoogleReviewsSection profile={googleProfile} />

      <section aria-label="Approved Sankalp Holidays testimonials" className="catalog-section pt-0">
        <div className="container-shell">
          {result.items.length ? (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {result.items.map((review) => (
                  <article className="rounded-xl border border-[#d2d8d4] bg-white p-6" key={review.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl text-[#171d1b]">{review.customerName}</h2>
                        <p className="mt-1 text-sm text-[#59635e]">{review.packageTitle}</p>
                      </div>
                      <span aria-label={`${review.rating} out of 5`} className="text-sm font-semibold text-[#546252]">{review.rating} / 5</span>
                    </div>
                    <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#414845]">{review.reviewText}</p>
                    {review.travelDate ? <time className="mt-4 block text-xs text-[#78817c]">Travel date: {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(review.travelDate))}</time> : null}
                    {review.verifiedTraveller ? <span className="mt-4 inline-flex rounded-full bg-[#eff5f1] px-3 py-1 text-xs font-semibold text-[#355849]">Verified Traveller</span> : null}
                  </article>
                ))}
              </div>
              {totalPages > 1 ? (
                <nav aria-label="Testimonial pages" className="mt-8 flex justify-center gap-3">
                  {page > 1 ? <Link className="rounded-lg border px-4 py-2" href={`?page=${page - 1}`}>Previous</Link> : null}
                  <span className="px-4 py-2 text-sm">Page {page} of {totalPages}</span>
                  {page < totalPages ? <Link className="rounded-lg border px-4 py-2" href={`?page=${page + 1}`}>Next</Link> : null}
                </nav>
              ) : null}
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-[#aab7b0] bg-white p-12 text-center">
              <h2 className="font-display text-3xl">No approved testimonials yet</h2>
              <p className="mt-3 text-sm text-[#59635e]">Only reviews approved by the Sankalp Holidays team appear here.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
