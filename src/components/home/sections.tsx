import Image from "next/image";
import Link from "next/link";
import { cache } from "react";
import { featuredDestinationSlugs, galleryImages, homepageCarouselPackageSlugs, tourCategories } from "@/config/homepage-content";
import { company } from "@/config/site-content";
import { isStitchDesignPreview, stitchHomepagePackages, stitchPreviewDestinations } from "@/config/stitch-preview-content";
import { ButtonLink } from "@/components/ui/button-link";
import { DestinationGrid, EmptyCatalogue, formatStartingPrice, PackageGrid } from "@/components/catalog/catalog-ui";
import { listPublishedDestinations } from "@/modules/destinations/services/destination.service";
import { listPublishedPackages } from "@/modules/packages/services/package.service";
import { listPublicGalleryItems } from "@/modules/gallery/services/public-gallery.service";
import { listPublicOffers } from "@/modules/offers/services/public-offer.service";
import { listPublicBlogPosts } from "@/modules/blog/services/public-blog.service";
import { getPublicSiteSettings } from "@/modules/settings/services/public-site-settings.service";
import { EnquiryForm } from "@/components/home/enquiry-form";
import { HeroCarousel, type HeroCarouselSlide } from "@/components/home/hero-carousel";

function ArrowIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 16 16">
      <path d="M2.5 8h10m0 0L8.7 4.2M12.5 8l-3.8 3.8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  className = "",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={`section-heading ${className}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="font-display text-4xl font-medium leading-[0.98] tracking-[-0.035em] text-ink sm:text-5xl lg:text-6xl">{title}</h2>
      {description ? <p className="section-description">{description}</p> : null}
    </div>
  );
}

const getHomepagePackages = cache(async () => {
  const preview = isStitchDesignPreview();
  try {
    const packageResult = await listPublishedPackages({ page: 1, limit: 50, sort: "featured" });
    if (packageResult.data.length) return { packages: packageResult.data, illustrative: false };
  } catch (error) {
    if (!preview) throw error;
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Homepage Packages] Published records unavailable; using labelled design preview (${errorName}).`);
  }

  return preview
    ? { packages: stitchHomepagePackages, illustrative: true }
    : { packages: [], illustrative: false };
});

export async function HeroSection() {
  const { packages, illustrative } = await getHomepagePackages();
  const packagesBySlug = new Map(packages.map((packageItem) => [packageItem.slug, packageItem]));
  const carouselPackages = homepageCarouselPackageSlugs.flatMap((slug) => {
    const packageItem = packagesBySlug.get(slug);
    return packageItem ? [packageItem] : [];
  });
  const packagesForSlides = carouselPackages.length ? carouselPackages : packages;
  const slides: HeroCarouselSlide[] = packagesForSlides.flatMap((packageItem) => {
    const cover = packageItem.images.find((image) => image.isCover && image.url) ??
      [...packageItem.images].sort((a, b) => a.sortOrder - b.sortOrder).find((image) => image.url);
    if (!cover?.url) return [];
    return [{
      slug: packageItem.slug,
      title: packageItem.title,
      summary: packageItem.summary ?? "",
      imageUrl: cover.url,
      imageAlt: cover.altText,
      ...(illustrative ? { illustrative: true } : {}),
      ...(packageItem.priceFrom !== undefined ? { priceLabel: formatStartingPrice(packageItem.priceFrom) } : {}),
    }];
  }).slice(0, homepageCarouselPackageSlugs.length);

  return <HeroCarousel slides={slides} />;
}

export function TourCategorySection() {
  const domestic = tourCategories[0];
  const secondary = tourCategories.slice(1);
  const featured = secondary.slice(0, 2);
  const bottom = secondary.slice(2);

  return (
    <section className="section-space bg-canvas" id="tour-categories">
      <div className="container-shell">
        <div className="home-section-intro">
          <SectionHeading eyebrow="Experience the extraordinary" title="Curated travel categories" />
          <p className="section-description">Every travel style calls for a distinct touch. Explore journeys for cultural discoveries, quiet retreats and shared family moments.</p>
        </div>
        <div className="category-editorial-grid">
          <article className="category-feature-card">
            <div className="category-feature-card__copy">
              <div className="category-card__topline"><span>Featured category</span><span>01 — India</span></div>
              <h3>Domestic Escapes</h3>
              <p>Journeys across India’s landscapes, heritage and hill stations, including Kashmir, Rajasthan and Kerala.</p>
              <Link className="home-text-link" href={domestic.href}>Explore domestic escapes <ArrowIcon /></Link>
            </div>
            <Link aria-label="Explore domestic journeys" className="category-feature-card__image" href={domestic.href}>
              <Image alt={domestic.imageAlt} className="object-cover transition-transform duration-700 group-hover:scale-105" fill sizes="(max-width: 767px) 100vw, 58vw" src={domestic.image} />
            </Link>
          </article>
          <div className="category-feature-stack">
            {featured.map((category, index) => (
              <Link className="category-feature-card category-feature-card--compact" href={category.href} key={category.id}>
                <div className="category-card__topline"><span>{index === 0 ? "Worldwide" : "Sacred trails"}</span><span>0{index + 2}</span></div>
                <h3>{index === 0 ? "International Journeys" : "Spiritual Journeys"}</h3>
                <p>{index === 0 ? "Explore trips across destinations beyond India." : "Explore pilgrimage routes including Char Dham and Jyotirlinga journeys."}</p>
                <span className="home-text-link">{index === 0 ? "Discover global tours" : "View pilgrimage journeys"} <ArrowIcon /></span>
              </Link>
            ))}
          </div>
          {bottom.map((category, index) => (
            <Link className="category-feature-card category-feature-card--bottom" href={category.href} key={category.id}>
              <div className="category-card__topline"><span>{index === 0 ? "Pristine nature" : "Shared journeys"}</span><span>0{index + 4}</span></div>
              <h3>{index === 0 ? "North East Discoveries" : "Group Adventures"}</h3>
              <p>{index === 0 ? "Explore Meghalaya, Assam, Sikkim and the wider North East." : "Talk with the team about a journey planned for your group."}</p>
              <span className="home-text-link">{index === 0 ? "Explore the North East" : "Discuss group travel"} <ArrowIcon /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export async function DestinationSection() {
  const destinations = isStitchDesignPreview()
    ? stitchPreviewDestinations
    : (() => null)();
  let displayDestinations = destinations;
  if (!displayDestinations) {
    const result = await listPublishedDestinations({ page: 1, limit: 50 });
    const bySlug = new Map(result.data.map((item) => [item.slug, item]));
    displayDestinations = featuredDestinationSlugs.flatMap((slug) => {
      const item = bySlug.get(slug);
      return item ? [item] : [];
    });
  }

  return (
    <section className="section-space bg-sage" id="destinations">
      <div className="container-shell">
        <div className="home-section-intro home-section-intro--narrow">
          <SectionHeading eyebrow="Handpicked locales" title="Discover places worth travelling for" description="Explore destinations that inspire unforgettable journeys." />
          <ButtonLink href="/destinations" variant="outline">Explore destinations <ArrowIcon /></ButtonLink>
        </div>
        <div className="mt-10">
          {displayDestinations.length ? <DestinationGrid destinations={displayDestinations} /> : <EmptyCatalogue action="Browse destinations" description="Published destination details will appear here as they are approved by the Sankalp Holidays team." href="/destinations" title="Explore destinations" />}
        </div>
      </div>
    </section>
  );
}

export async function FeaturedPackageSection() {
  const { packages } = await getHomepagePackages();
  const featuredPackages = packages.slice(0, 4);

  return (
    <section className="section-space bg-canvas" id="packages">
      <div className="container-shell">
        <div className="home-section-intro">
          <SectionHeading eyebrow="Curated packages" title="Find your next journey" description="Browse a few journeys and open a package to see its details." />
          <ButtonLink href="/packages" variant="outline">All packages <ArrowIcon /></ButtonLink>
        </div>
        <p className="price-note mt-4">Dates, inclusions and current rates are confirmed with the team.</p>
        <div className="package-category-links" aria-label="Package categories">
          <Link className="is-active" href="/packages">All packages</Link>
          <Link href="/domestic-tours">Domestic escapes</Link>
          <Link href="/pilgrimage-tours">Spiritual &amp; pilgrimage</Link>
          <Link href="/north-east-tours">North East</Link>
          <Link href="/international-tours">International</Link>
        </div>
        {featuredPackages.length ? <PackageGrid packages={featuredPackages} /> : <EmptyCatalogue action="Browse packages" description="Published package details will appear here when approved for the website." href="/packages" title="Find a journey to explore" />}
      </div>
    </section>
  );
}

export function WhySankalpSection() {
  const reasons = [
    { icon: "01", title: "Thoughtfully planned itineraries", text: "Discuss the route, pace and trip details with the Sankalp Holidays team." },
    { icon: "02", title: "Personalised travel assistance", text: "Share your preferences and travel dates to shape a suitable journey." },
    { icon: "03", title: "Experiences across budgets", text: "Talk through trip options and the quote for your selected dates." },
    { icon: "04", title: "Support for your journey", text: "Keep in touch with the team as the travel arrangements are confirmed." },
  ];
  return (
    <section className="section-space bg-brand text-white" id="why-sankalp">
      <div className="container-shell">
        <div className="home-section-intro home-section-intro--light">
          <SectionHeading eyebrow="Our honest promise" title="Travel with confidence. Travel with Sankalp." description="A clear conversation helps shape a journey around your plans." />
        </div>
        <div className="trust-grid mt-12">
          {reasons.map((reason) => <article className="trust-card" key={reason.icon}><span>{reason.icon}</span><h3>{reason.title}</h3><p>{reason.text}</p></article>)}
        </div>
      </div>
    </section>
  );
}

export function SpecialJourneysSection() {
  return (
    <>
      <section className="section-space bg-canvas" id="pilgrimage">
        <div className="container-shell feature-split">
          <div className="feature-split__copy"><p className="eyebrow">Journeys that go beyond destinations</p><h2>Meaningful journeys, planned with care.</h2><p>Explore pilgrimage routes such as 12 Jyotirlinga, Char Dham and Kailash Mansarovar. Route details and arrangements are confirmed with the team.</p><Link className="home-text-link" href="/pilgrimage-tours">Explore pilgrimage journeys <ArrowIcon /></Link></div>
          <Link className="feature-split__image" href="/pilgrimage-tours"><Image alt="Kedarnath temple below Himalayan peaks" className="object-cover" fill sizes="(max-width: 767px) 100vw, 50vw" src="/images/char-dham-yatra.webp" /></Link>
        </div>
      </section>
      <section className="section-space bg-sage" id="north-east">
        <div className="container-shell feature-split feature-split--reverse">
          <div className="feature-split__copy"><p className="eyebrow">Discover the North East</p><h2>Take the scenic route through a different landscape.</h2><p>Explore North East destinations and published journeys. Ask the team about routes, travel dates and availability.</p><Link className="home-text-link" href="/north-east-tours">Explore North East journeys <ArrowIcon /></Link></div>
          <Link className="feature-split__image" href="/north-east-tours"><Image alt="Waterfall in Meghalaya" className="object-cover" fill sizes="(max-width: 767px) 100vw, 50vw" src="/images/meghalaya.webp" /></Link>
        </div>
      </section>
    </>
  );
}

export function TravellerFeedbackSection() {
  return (
    <section className="section-space bg-canvas" id="traveller-feedback">
      <div className="container-shell feedback-panel">
        <div><p className="eyebrow">Memories that travel with you</p><h2>Read traveller feedback.</h2><p>See reviews shared publicly on Google.</p></div>
        <a className="feedback-link" href={company.googleReviewsHref} rel="noreferrer" target="_blank">Read Google reviews <ArrowIcon /></a>
      </div>
    </section>
  );
}

export async function GallerySection() {
  const managedGallery = isStitchDesignPreview() ? [] : await listPublicGalleryItems(8);
  const images = managedGallery.length ? managedGallery.map((item) => ({ src: item.image.url, alt: item.image.altText, label: item.caption ?? "" })) : galleryImages;
  return (
    <section className="section-space bg-sage" id="gallery">
      <div className="container-shell">
        <div className="home-section-intro"><SectionHeading eyebrow="Moments from our journeys" title="Places to start imagining." /><ButtonLink href="/#contact" variant="outline">Plan your trip <ArrowIcon /></ButtonLink></div>
        <div className="gallery-grid mt-10">
          {images.map((image, index) => <figure className={`gallery-item gallery-item--${index + 1}`} key={`${image.src}-${index}`}><div className="relative h-full min-h-56 overflow-hidden rounded-xl"><Image alt={image.alt} className="object-cover transition-transform duration-700 hover:scale-105" fill sizes="(max-width: 768px) 50vw, 33vw" src={image.src} unoptimized={image.src.startsWith("http")} /><figcaption>{image.label}</figcaption></div></figure>)}
        </div>
      </div>
    </section>
  );
}

export async function TravelInspirationSection() {
  const posts = isStitchDesignPreview() ? { items: [] } : await listPublicBlogPosts({ page: 1, limit: 3 });
  if (!posts.items.length) return null;
  return (
    <section className="section-space bg-canvas" id="travel-inspiration">
      <div className="container-shell"><div className="home-section-intro"><SectionHeading eyebrow="Travel inspiration" title="Ideas for the road ahead." description="Read travel articles published by Sankalp Holidays." /><ButtonLink href="/travel-inspiration" variant="outline">All articles <ArrowIcon /></ButtonLink></div>
        <div className="inspiration-grid mt-10">{posts.items.map((post) => <Link className="inspiration-card" href={`/blog/${post.slug}`} key={post.id}><div className="inspiration-card__image">{post.featuredImage?.url ? <Image alt={post.featuredImage.altText} className="object-cover transition-transform duration-700 hover:scale-105" fill sizes="(max-width: 768px) 100vw, 33vw" src={post.featuredImage.url} unoptimized={post.featuredImage.url.startsWith("http")} /> : <div className="grid h-full place-items-center bg-[#e3ebe5] text-sm text-[#546252]">Sankalp Holidays</div>}</div><p className="eyebrow">{post.category ?? "Travel inspiration"}</p><h3>{post.title}</h3>{post.excerpt ? <p>{post.excerpt}</p> : null}<span className="home-text-link">Read article <ArrowIcon /></span></Link>)}</div>
      </div>
    </section>
  );
}

export async function OffersSection() {
  const offers = isStitchDesignPreview() ? [] : await listPublicOffers(3);
  return (
    <section className="section-space bg-sage" id="offers">
      <div className="container-shell">{offers.length ? <><div className="home-section-intro"><SectionHeading eyebrow="Current offers" title="Travel offers from Sankalp Holidays." description="Published offers are shown only within their approved validity dates." /></div><div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{offers.map((offer) => <article className="overflow-hidden rounded-xl border border-[#d2d8d4] bg-white" key={offer.id}>{offer.image?.url ? <div className="relative h-52"><Image alt={offer.image.altText} className="object-cover" fill sizes="(max-width: 768px) 100vw, 33vw" src={offer.image.url} unoptimized={offer.image.url.startsWith("http")} /></div> : null}<div className="p-5"><p className="text-xs font-bold uppercase tracking-wide text-[#546252]">Valid {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(offer.validFrom))} – {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(new Date(offer.validUntil))}</p><h3 className="mt-3 font-display text-2xl text-[#171d1b]">{offer.title}</h3><p className="mt-2 text-sm leading-6 text-[#59635e]">{offer.description}</p>{offer.packageTitles.length ? <p className="mt-3 text-xs text-[#78817c]">Applies to: {offer.packageTitles.join(", ")}</p> : null}</div></article>)}</div></> : <div className="offers-panel"><div className="offers-panel__copy"><p className="eyebrow eyebrow--light">Travel planning</p><h2>Ask about travel options for your dates.</h2><p>Availability and pricing are confirmed with the Sankalp Holidays team.</p><ButtonLink href="/#contact" variant="light">Ask the team <ArrowIcon /></ButtonLink></div><div aria-hidden="true" className="offers-panel__ornament"><span>Go</span><span>somewhere</span></div></div>}</div>
    </section>
  );
}

export async function ContactSection({ initialPackageSlug }: { initialPackageSlug?: string }) {
  const preview = isStitchDesignPreview();
  const managed = preview ? null : await getPublicSiteSettings().catch((error: unknown) => {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Homepage Contact] Managed settings unavailable (${errorName}).`);
    return null;
  });
  const phone = managed ? managed.phones?.[0] : company.phone;
  const email = managed ? managed.emails?.[0] : company.email;
  const address = managed ? managed.officeAddress : company.address;
  const contactHref = phone ? `tel:${phone.replace(/[^+\d]/g, "")}` : email ? `mailto:${email}` : "#contact";
  const publishedContent = await Promise.all([
    listPublishedPackages({ page: 1, limit: 50, sort: "featured" }),
    listPublishedDestinations({ page: 1, limit: 50 }),
  ]).catch((error: unknown) => {
    if (!preview) throw error;
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Homepage Contact] Published enquiry options unavailable (${errorName}).`);
    return null;
  });
  const enquiryPackages = publishedContent?.[0].data.map((item) => ({ id: item.id, title: item.title, slug: item.slug, destinations: item.destinations.map((destination) => ({ id: destination.id, name: destination.name })) })) ?? [];
  const enquiryDestinations = publishedContent?.[1].data.map((item) => ({ id: item.id, name: item.name, slug: item.slug })) ?? [];
  return (
    <section className="contact-section section-space bg-canvas" id="contact">
      <div className="container-shell contact-editorial"><div><p className="eyebrow">Your next journey starts here</p><h2>Tell us where you would like to go.</h2><p>Share your destination ideas and travel dates. The team can discuss an itinerary and current quote with you.</p><ButtonLink href={contactHref} variant="primary">Talk to the team <ArrowIcon /></ButtonLink></div><div className="contact-card">{phone ? <a className="contact-card__primary" href={`tel:${phone.replace(/[^+\d]/g, "")}`}><span className="contact-card__label">Call Sankalp Holidays</span><span>{phone}</span></a> : null}{email ? <a className="contact-card__secondary" href={`mailto:${email}`}>{email} <ArrowIcon /></a> : null}{address ? <p className="contact-card__address">{address}</p> : null}</div></div>
      <div className="container-shell mt-10"><div className="rounded-xl border border-[#d2d8d4] bg-white p-5 sm:p-8"><div className="max-w-2xl"><p className="eyebrow">Plan a trip</p><h3 className="font-display text-3xl text-ink sm:text-4xl">Send us your travel enquiry.</h3><p className="mt-3 text-sm leading-6 text-[#59635e]">Your contact details are shared only with authorized staff to follow up on this request.</p></div><EnquiryForm destinations={enquiryDestinations} initialPackageSlug={initialPackageSlug} packages={enquiryPackages} /></div></div>
    </section>
  );
}

export function HomepageSections({ initialPackageSlug }: { initialPackageSlug?: string }) {
  return <main className="home-page" id="main-content"><HeroSection /><TourCategorySection /><DestinationSection /><FeaturedPackageSection /><WhySankalpSection /><SpecialJourneysSection /><TravellerFeedbackSection /><GallerySection /><TravelInspirationSection /><OffersSection /><ContactSection initialPackageSlug={initialPackageSlug} /></main>;
}
