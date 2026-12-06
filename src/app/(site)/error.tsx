"use client";

import { ButtonLink } from "@/components/ui/button-link";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="catalog-page" id="main-content">
      <section className="catalog-section">
        <div className="container-shell">
          <div className="catalog-error" role="alert">
            <p className="eyebrow">A short pause</p>
            <h1>We couldn’t load this travel information.</h1>
            <p>Please try again in a moment, or contact Sankalp Holidays for help planning your trip.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button className="catalog-error__retry" onClick={() => reset()} type="button">Try again</button>
              <ButtonLink href="/#contact" variant="outline">Contact the team <span aria-hidden="true">↗</span></ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
