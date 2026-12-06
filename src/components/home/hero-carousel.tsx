"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/button-link";

export type HeroCarouselSlide = {
  slug: string;
  title: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
  priceLabel?: string;
  illustrative?: boolean;
};

function ArrowIcon({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 16 16">
      {direction === "previous" ? (
        <path d="M13.5 8h-10m0 0 3.8 3.8M3.5 8l3.8-3.8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      ) : (
        <path d="M2.5 8h10m0 0-3.8-3.8M12.5 8l-3.8 3.8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      )}
    </svg>
  );
}

export function HeroCarousel({ slides }: { slides: HeroCarouselSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setActiveIndex((index) => (index + 1) % slides.length);
      }
    }, 5500);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, prefersReducedMotion, slides.length]);

  if (slides.length === 0) return null;

  const activeSlide = slides[activeIndex % slides.length];
  const packageHref = `/packages/${activeSlide.slug}`;
  const enquiryHref = `/?package=${encodeURIComponent(activeSlide.slug)}#contact`;

  function goTo(index: number) {
    setIsPaused(true);
    setActiveIndex((index + slides.length) % slides.length);
  }

  return (
    <section aria-label="Featured travel packages" aria-roledescription="carousel" className="hero-section hero-carousel relative isolate overflow-hidden bg-brand text-white">
      <div className="hero-section__image absolute inset-0 -z-20" key={activeSlide.slug}>
        <Link aria-label={`View ${activeSlide.title}`} className="hero-carousel__image-link" href={packageHref}>
          <Image
            alt={activeSlide.imageAlt}
            className="hero-carousel__image object-cover object-center"
            fill
            fetchPriority={activeIndex === 0 ? "high" : "auto"}
            loading={activeIndex === 0 ? "eager" : "lazy"}
            sizes="100vw"
            src={activeSlide.imageUrl}
            unoptimized={activeSlide.imageUrl.startsWith("http")}
          />
        </Link>
      </div>
      <div aria-hidden="true" className="hero-section__veil absolute inset-0 -z-10" />
      <div className="container-shell relative z-10 flex min-h-[min(860px,calc(100svh-80px))] flex-col justify-end pb-24 pt-28 sm:min-h-[min(920px,calc(100svh-80px))] sm:pb-28">
        <div className="max-w-4xl">
          <p className="hero-kicker"><span aria-hidden="true" />Sankalp Holidays <span aria-hidden="true">•</span> Premium travel curation</p>
          <h1 className="max-w-[14ch] font-display text-6xl font-medium leading-[0.96] tracking-[-0.045em] sm:text-7xl lg:text-[6.5rem]">
            Your Journey,<br className="hidden sm:block" /> Our Commitment.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
            Discover destinations and thoughtfully curated travel experiences. From memorable family holidays to meaningful spiritual journeys, let us help you plan your next trip.
          </p>
          <Link aria-live={isPaused ? "polite" : "off"} className="hero-carousel__caption" href={packageHref}>
            <span className="hero-carousel__caption-label">{activeSlide.illustrative ? "Illustrative preview package" : "Featured package"}</span>
            <span className="hero-carousel__caption-title">{activeSlide.title}</span>
            {activeSlide.summary ? <span className="hero-carousel__caption-summary">{activeSlide.summary}</span> : null}
            {activeSlide.priceLabel ? <span className="hero-carousel__caption-price">{activeSlide.illustrative ? "Illustrative price" : "Starting from"} {activeSlide.priceLabel}</span> : null}
            <span className="hero-carousel__caption-action">View package <span aria-hidden="true">↗</span></span>
          </Link>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={enquiryHref} variant="light">Enquire about this package <ArrowIcon direction="next" /></ButtonLink>
            <ButtonLink href="/packages" variant="outline">Explore all packages</ButtonLink>
          </div>
          <div className="hero-promises mt-7 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/20 pt-5">
            <span><i aria-hidden="true">✦</i> Thoughtfully planned itineraries</span>
            <span><i aria-hidden="true">⌂</i> Handpicked accommodations</span>
            <span><i aria-hidden="true">↗</i> Dedicated on-trip support</span>
          </div>
        </div>
      </div>

      {slides.length > 1 ? (
        <div aria-label="Carousel controls" className="hero-carousel__controls" role="group">
          <button aria-label="Previous package" className="hero-carousel__arrow" onClick={() => goTo(activeIndex - 1)} type="button">
            <ArrowIcon direction="previous" />
          </button>
          <div aria-label="Choose featured package" className="hero-carousel__indicators" role="group">
            {slides.map((slide, index) => (
              <button
                aria-current={index === activeIndex ? "true" : undefined}
                aria-label={`Show ${slide.title}`}
                className={`hero-carousel__indicator${index === activeIndex ? " is-active" : ""}`}
                key={slide.slug}
                onClick={() => goTo(index)}
                type="button"
              />
            ))}
          </div>
          <button aria-label="Next package" className="hero-carousel__arrow" onClick={() => goTo(activeIndex + 1)} type="button">
            <ArrowIcon direction="next" />
          </button>
          <button
            aria-label={prefersReducedMotion ? "Automatic slides disabled by reduced motion setting" : isPaused ? "Play automatic slides" : "Pause automatic slides"}
            aria-pressed={isPaused || prefersReducedMotion}
            className="hero-carousel__pause"
            disabled={prefersReducedMotion}
            onClick={() => {
              if (!prefersReducedMotion) setIsPaused((paused) => !paused);
            }}
            type="button"
          >
            {isPaused || prefersReducedMotion ? "Play" : "Pause"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
