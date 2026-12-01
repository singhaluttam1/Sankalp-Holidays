import Image from "next/image";
import Link from "next/link";
import {
  destinations,
  featuredPackages,
  galleryImages,
  tourCategories,
} from "@/config/homepage-content";
import { company } from "@/config/site-content";
import { ButtonLink } from "@/components/ui/button-link";

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      fill="none"
      viewBox="0 0 16 16"
    >
      <path
        d="M2.5 8h10m0 0L8.7 4.2M12.5 8l-3.8 3.8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  centered?: boolean;
}) {
  return (
    <div className={centered ? "section-heading section-heading--center" : "section-heading"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="font-display text-4xl font-medium leading-[0.98] tracking-[-0.035em] text-ink sm:text-5xl lg:text-6xl">
        {title}
      </h2>
      {description ? <p className="section-description">{description}</p> : null}
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="hero-section relative isolate overflow-hidden bg-brand text-white">
      <div className="hero-section__image absolute inset-0 -z-20">
        <Image
          alt=""
          aria-hidden="true"
          className="object-cover object-center"
          fill
          fetchPriority="high"
          loading="eager"
          sizes="100vw"
          src="/images/kashmir.webp"
        />
      </div>
      <div aria-hidden="true" className="hero-section__veil absolute inset-0 -z-10" />

      <div className="container-shell flex min-h-[min(780px,calc(100svh-76px))] flex-col justify-center pb-24 pt-20 sm:min-h-[min(820px,calc(100svh-88px))] sm:pb-28">
        <div className="max-w-4xl">
          <p className="eyebrow eyebrow--light">
            Sankalp Holidays <span aria-hidden="true">·</span> Made for you
          </p>
          <h1 className="max-w-[12ch] font-display text-6xl font-medium leading-[0.9] tracking-[-0.045em] sm:text-7xl lg:text-8xl xl:text-[7.5rem]">
            Some places <em className="font-normal text-gold">stay with you.</em>
            <br />
            Go find yours.
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
            From Himalayan mornings to island sunsets. Extraordinary journeys,
            thoughtfully planned.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/#contact" variant="light">
              Plan my trip <ArrowIcon />
            </ButtonLink>
            <ButtonLink href="/#destinations" variant="outline">
              Explore destinations <ArrowIcon />
            </ButtonLink>
          </div>
        </div>

        <div className="hero-promises mt-12 grid max-w-2xl grid-cols-3 gap-4 pt-16 lg:mt-auto sm:gap-8">
          <p><span>01</span>Your pace</p>
          <p><span>02</span>Your people</p>
          <p><span>03</span>Your journey</p>
        </div>
      </div>

      <a className="hero-scroll hidden sm:flex" href="#tour-categories">
        Scroll to explore <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}

export function TourCategorySection() {
  return (
    <section className="section-space bg-canvas" id="tour-categories">
      <div className="container-shell">
        <SectionHeading
          centered
          description="Choose the kind of journey you have in mind. The team can help shape the route around your dates and interests."
          eyebrow="Curated with care"
          title="Find a journey that feels like yours."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {tourCategories.map((category, index) => (
            <Link
              className="category-card group"
              href={category.href}
              id={category.id}
              key={category.id}
            >
              <div className="category-card__image relative">
                <Image
                  alt={category.imageAlt}
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                  src={category.image}
                />
              </div>
              <div className="category-card__content">
                <p className="eyebrow">0{index + 1} · {category.label}</p>
                <h3>{category.title}</h3>
                <p>{category.description}</p>
                <span className="category-card__arrow" aria-hidden="true">
                  <ArrowIcon />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DestinationSection() {
  return (
    <section className="section-space" id="destinations">
      <div className="container-shell">
        <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            description="A few places to begin imagining your next trip."
            eyebrow="Handpicked locales"
            title="Places worth travelling for."
          />
          <ButtonLink className="self-start md:mb-2" href="/#contact" variant="outline">
            Talk through destinations <ArrowIcon />
          </ButtonLink>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((destination, index) => (
            <Link
              className={`destination-card group ${index === 0 ? "destination-card--feature" : ""}`}
              href="/#contact"
              key={destination.name}
            >
              <div className="destination-card__image relative">
                <Image
                  alt={destination.imageAlt}
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  src={destination.image}
                />
              </div>
              <div className="destination-card__veil" />
              <div className="destination-card__copy">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
                  {destination.region}
                </p>
                <h3>{destination.name}</h3>
                <p className="max-w-sm text-sm leading-6 text-white/85">
                  {destination.description}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                  Plan a trip <ArrowIcon />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedPackageSection() {
  return (
    <section className="section-space bg-white" id="packages">
      <div className="container-shell">
        <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            description="Explore a few journeys currently listed by Sankalp Holidays. Confirm dates, inclusions and current rates with the team."
            eyebrow="Featured journeys"
            title="A starting point for your plans."
          />
          <p className="price-note md:mb-2">Current rates are shared on enquiry.</p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {featuredPackages.map((packageItem) => (
            <article className="package-card" key={packageItem.title}>
              <div className="package-card__image relative">
                <Image
                  alt={packageItem.imageAlt}
                  className="object-cover"
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  src={packageItem.image}
                />
              </div>
              <div className="package-card__body">
                <p className="eyebrow">{packageItem.destination}</p>
                <h3>{packageItem.title}</h3>
                <div className="package-card__meta">
                  <span>{packageItem.duration}</span>
                  <span>Quote on enquiry</span>
                </div>
                <ButtonLink className="mt-5 w-full" href="/#contact" variant="primary">
                  Request a quote <ArrowIcon />
                </ButtonLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhySankalpSection() {
  const reasons = [
    {
      number: "01",
      title: "Planned around your trip",
      text: "Share your dates, destination ideas and preferences to discuss a route with the team.",
    },
    {
      number: "02",
      title: "Details confirmed with you",
      text: "Review the itinerary, inclusions and current quote for your chosen dates before confirming.",
    },
    {
      number: "03",
      title: "A direct conversation",
      text: "Call or email Sankalp Holidays to talk through your travel plans and questions.",
    },
  ];

  return (
    <section className="why-section section-space bg-brand text-white" id="why-sankalp">
      <div className="container-shell">
        <SectionHeading
          centered
          description="Make a plan that fits the way you want to travel."
          eyebrow="Travel, made personal"
          title="Thoughtful planning starts with a conversation."
        />
        <div className="mt-14 grid gap-8 md:grid-cols-3 md:gap-10">
          {reasons.map((reason) => (
            <article className="why-card" key={reason.number}>
              <span className="why-card__number">{reason.number}</span>
              <h3>{reason.title}</h3>
              <p>{reason.text}</p>
            </article>
          ))}
        </div>
        <div className="mt-12 text-center">
          <ButtonLink href="/#contact" variant="light">
            Talk to the team <ArrowIcon />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function SpecialJourneysSection() {
  return (
    <section className="section-space bg-canvas">
      <div className="container-shell">
        <SectionHeading
          centered
          description="Explore religious journeys and the distinct landscapes of North East India."
          eyebrow="Journeys beyond the usual"
          title="Go where the journey means more."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <article className="special-card group" id="pilgrimage">
            <div className="special-card__image relative">
              <Image
                alt="Kedarnath temple below Himalayan peaks"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                src="/images/char-dham-yatra.webp"
              />
            </div>
            <div className="special-card__veil" />
            <div className="special-card__copy">
              <p className="eyebrow eyebrow--light">Sacred trails</p>
              <h3>Plan a pilgrimage journey.</h3>
              <p>12 Jyotirlinga, Char Dham, Kailash Mansarovar and more.</p>
              <Link className="text-link text-link--light" href="/#contact">
                Discuss your route <ArrowIcon />
              </Link>
            </div>
          </article>

          <article className="special-card group" id="north-east">
            <div className="special-card__image relative">
              <Image
                alt="Living root bridge in Meghalaya"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                src="/images/meghalaya.webp"
              />
            </div>
            <div className="special-card__veil" />
            <div className="special-card__copy">
              <p className="eyebrow eyebrow--light">North East India</p>
              <h3>Find a different pace.</h3>
              <p>Explore Assam, Meghalaya, Sikkim and the wider North East.</p>
              <Link className="text-link text-link--light" href="/#contact">
                Plan a North East trip <ArrowIcon />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export function TravellerFeedbackSection() {
  return (
    <section className="feedback-section section-space bg-white" id="traveller-feedback">
      <div className="container-shell flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#f1efe7] px-6 py-10 sm:px-10 lg:flex-row lg:items-center lg:px-14 lg:py-12">
        <div className="max-w-2xl">
          <p className="eyebrow">Traveller feedback</p>
          <h2 className="font-display text-4xl font-medium leading-tight text-ink sm:text-5xl">
            Hear from people who have travelled with Sankalp Holidays.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">
            Read public traveller feedback shared through Google.
          </p>
        </div>
        <a
          className="inline-flex min-h-12 shrink-0 items-center gap-3 rounded-full border border-brand/25 px-5 py-3 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/60"
          href={company.googleReviewsHref}
          rel="noreferrer"
          target="_blank"
        >
          Read Google reviews <ArrowIcon />
        </a>
      </div>
    </section>
  );
}

export function GallerySection() {
  return (
    <section className="section-space bg-canvas" id="gallery">
      <div className="container-shell">
        <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            description="A glimpse of places featured across the Sankalp Holidays website."
            eyebrow="Moments from the journey"
            title="Let the places speak."
          />
          <ButtonLink className="self-start md:mb-2" href="/#contact" variant="outline">
            Plan a journey <ArrowIcon />
          </ButtonLink>
        </div>

        <div className="gallery-grid mt-10">
          {galleryImages.map((image, index) => (
            <figure className={`gallery-item gallery-item--${index + 1}`} key={image.src}>
              <div className="relative h-full min-h-56 overflow-hidden rounded-3xl">
                <Image
                  alt={image.alt}
                  className="object-cover transition-transform duration-700 hover:scale-105"
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  src={image.src}
                />
                <figcaption>{image.label}</figcaption>
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function OffersSection() {
  return (
    <section className="offers-section section-space bg-white" id="offers">
      <div className="container-shell">
        <div className="offers-panel">
          <div className="offers-panel__copy">
            <p className="eyebrow eyebrow--light">Offers and seasonal ideas</p>
            <h2>Ask what is available for your dates.</h2>
            <p>
              Offers depend on the itinerary and travel dates. Contact Sankalp Holidays
              to ask about current availability.
            </p>
            <ButtonLink href="/#contact" variant="light">
              Ask about offers <ArrowIcon />
            </ButtonLink>
          </div>
          <div aria-hidden="true" className="offers-panel__ornament">
            <span>Travel</span>
            <span>your way</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  return (
    <section className="contact-section section-space bg-canvas" id="contact">
      <div className="container-shell grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <p className="eyebrow">Your next journey starts here</p>
          <h2 className="max-w-3xl font-display text-5xl font-medium leading-[0.95] tracking-[-0.04em] text-ink sm:text-6xl lg:text-7xl">
            Tell us where you would like to go.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
            Share your route and travel dates with the team. Current rates and availability
            are confirmed on enquiry.
          </p>
        </div>
        <div className="contact-card">
          <a className="contact-card__primary" href={company.phoneHref}>
            <span className="contact-card__label">Call Sankalp Holidays</span>
            <span>{company.phone}</span>
          </a>
          <a className="contact-card__secondary" href={company.emailHref}>
            {company.email} <ArrowIcon />
          </a>
          <p className="contact-card__address">{company.address}</p>
        </div>
      </div>
    </section>
  );
}

export function HomepageSections() {
  return (
    <main id="main-content">
      <HeroSection />
      <DestinationSection />
      <FeaturedPackageSection />
      <TourCategorySection />
      <WhySankalpSection />
      <SpecialJourneysSection />
      <TravellerFeedbackSection />
      <GallerySection />
      <OffersSection />
      <ContactSection />
    </main>
  );
}
