import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button-link";
import { getPublicSiteSettings } from "@/modules/settings/services/public-site-settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about the travel journeys offered by Sankalp Holidays and get in touch to discuss your plans.",
  alternates: { canonical: "/about" },
};

const journeys = [
  {
    title: "Domestic Tours",
    description: "Explore published tour options across India.",
    href: "/domestic-tours",
  },
  {
    title: "International Tours",
    description: "Share your plans for an international trip.",
    href: "/international-tours",
  },
  {
    title: "Pilgrimage Tours",
    description: "Enquire about 12 Jyotirlinga, Char Dham, Kailash Mansarovar and other religious journeys.",
    href: "/pilgrimage-tours",
  },
  {
    title: "North East Tours",
    description: "Explore North East tour options and published packages.",
    href: "/north-east-tours",
  },
  {
    title: "Group Tours",
    description: "View group tour options and enquire about your plans.",
    href: "/group-tours",
  },
];

export default async function AboutPage() {
  let approvedDescription: string | undefined;
  try {
    approvedDescription = (await getPublicSiteSettings())?.description?.trim();
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[About page] Managed settings unavailable (${errorName}).`);
  }

  const description = approvedDescription ||
    "Sankalp Holidays welcomes enquiries for domestic, international, pilgrimage, North East and group journeys. Share your travel preferences and the team can follow up to discuss your plans.";

  return (
    <main className="catalog-page about-page" id="main-content">
      <section className="bg-[#f7f6f0] pb-14 pt-7 sm:pb-20 sm:pt-10">
        <div className="container-shell">
          <nav aria-label="Breadcrumb" className="catalog-breadcrumbs">
            <ol>
              <li><Link href="/">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">About Us</li>
            </ol>
          </nav>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <div className="max-w-2xl">
              <p className="eyebrow">About Sankalp Holidays</p>
              <h1 className="mt-3 font-display text-5xl font-medium leading-[0.98] tracking-[-0.04em] text-[#002920] sm:text-6xl lg:text-7xl">
                Travel starts with a conversation.
              </h1>
              <p className="mt-5 text-base leading-8 text-[#414845] sm:text-lg">
                {description}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/contact#enquiry-form" variant="primary">Plan your trip <span aria-hidden="true">↗</span></ButtonLink>
                <ButtonLink href="/destinations" variant="outline">Explore destinations <span aria-hidden="true">↗</span></ButtonLink>
              </div>
            </div>

            <div className="relative min-h-[19rem] overflow-hidden rounded-2xl bg-[#dfe8e1] sm:min-h-[27rem]">
              <Image
                alt="Kashmir mountain and lake landscape"
                className="object-cover"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 50vw"
                src="/images/kashmir.webp"
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="journeys-title" className="bg-white py-14 sm:py-20">
        <div className="container-shell">
          <div className="max-w-2xl">
            <p className="eyebrow">Where you can go</p>
            <h2 className="mt-3 font-display text-4xl font-medium leading-tight tracking-[-0.035em] text-[#002920] sm:text-5xl" id="journeys-title">
              Journeys to explore
            </h2>
            <p className="mt-4 text-base leading-7 text-[#59635e]">
              Browse the available tour categories, then send an enquiry with the destination and travel details you have in mind.
            </p>
          </div>

          <ul className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {journeys.map((journey) => (
              <li className="h-full" key={journey.href}>
                <Link className="group flex h-full min-h-48 flex-col rounded-2xl border border-[#d2d8d4] bg-[#f7f6f0] p-6 transition-colors hover:border-[#183f35] hover:bg-[#eff5f1] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#183f35]/20" href={journey.href}>
                  <h3 className="font-display text-2xl font-medium text-[#002920]">{journey.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#59635e]">{journey.description}</p>
                  <span className="mt-auto pt-5 text-sm font-semibold text-[#183f35]">
                    Explore journeys <span aria-hidden="true">↗</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
