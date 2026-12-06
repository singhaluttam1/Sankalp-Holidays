import Link from "next/link";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EnquiryForm } from "@/components/home/enquiry-form";
import { company } from "@/config/site-content";
import { listPublishedDestinations } from "@/modules/destinations/services/destination.service";
import { listPublishedPackages } from "@/modules/packages/services/package.service";
import { getPublicSiteSettings } from "@/modules/settings/services/public-site-settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Send a travel enquiry to Sankalp Holidays and share your destination and trip preferences.",
  alternates: { canonical: "/contact" },
};

type ContactPageProps = {
  searchParams: Promise<{ package?: string | string[] }>;
};

type DetailIconName = "phone" | "email" | "address";

function DetailIcon({ name }: { name: DetailIconName }) {
  const paths: Record<DetailIconName, ReactNode> = {
    phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.08 9.92a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.69A2 2 0 0 1 22 16.92Z" />,
    email: <><rect height="16" rx="2" width="20" x="2" y="4" /><path d="m22 7-10 6L2 7" /></>,
    address: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  };

  return (
    <svg aria-hidden="true" className="h-6 w-6 shrink-0 text-[#183f35]" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
      {paths[name]}
    </svg>
  );
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const query = await searchParams;
  const packageSlug = Array.isArray(query.package) ? query.package[0] : query.package;

  const [settings, packages, destinations] = await Promise.all([
    getPublicSiteSettings().catch((error: unknown) => {
      const errorName = error instanceof Error ? error.name : "UnknownError";
      console.error(`[Contact page] Managed settings unavailable (${errorName}).`);
      return null;
    }),
    listPublishedPackages({ page: 1, limit: 100, sort: "featured" }),
    listPublishedDestinations({ page: 1, limit: 100 }),
  ]);

  const phones = settings ? settings.phones ?? [] : [company.phone];
  const emails = settings ? settings.emails ?? [] : [company.email];
  const address = settings ? settings.officeAddress : company.address;
  const packageOptions = packages.data.map((item) => ({
    id: item.id,
    title: item.title,
    slug: item.slug,
    destinations: item.destinations.map((destination) => ({
      id: destination.id,
      name: destination.name,
    })),
  }));
  const destinationOptions = destinations.data.map((item) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
  }));

  return (
    <main className="catalog-page contact-page" id="main-content">
      <div className="container-shell pb-14 pt-7 sm:pb-20 sm:pt-10">
        <nav aria-label="Breadcrumb" className="catalog-breadcrumbs">
          <ol>
            <li><Link href="/">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">Contact Us</li>
          </ol>
        </nav>

        <header className="contact-page__heading">
          <p className="eyebrow">Contact Sankalp Holidays</p>
          <h1 className="mt-3 font-display text-5xl font-medium leading-[0.98] tracking-[-0.04em] text-[#002920] sm:text-6xl lg:text-7xl">
            Plan Your Journey With Us
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-[#414845] sm:text-lg">
            Share your travel preferences and the Sankalp Holidays team can follow up about your enquiry.
          </p>
        </header>

        <div className="mt-9 grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.9fr)] lg:items-start xl:mt-12">
          <section aria-labelledby="contact-enquiry-title" className="rounded-2xl border border-[#d2d8d4] bg-white p-5 sm:p-8 xl:p-10" id="enquiry-form">
            <h2 className="font-display text-3xl font-medium leading-tight text-[#002920] sm:text-4xl" id="contact-enquiry-title">
              Travel Enquiry Form
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#59635e] sm:text-base">
              Fields marked with <span className="font-semibold text-[#ba1a1a]">*</span> are required. Your contact details are available only to authorized staff handling enquiries.
            </p>
            <EnquiryForm
              destinations={destinationOptions}
              initialPackageSlug={packageSlug}
              packages={packageOptions}
              variant="contact-page"
            />
          </section>

          <aside className="grid gap-5">
            <section aria-labelledby="direct-contact-title" className="rounded-2xl border border-[#d2d8d4] bg-white p-6 sm:p-8">
              <p className="eyebrow">Direct contact</p>
              <h2 className="mt-2 font-display text-3xl font-medium leading-tight text-[#002920]" id="direct-contact-title">
                Speak With Our Team
              </h2>

              <div className="mt-6 divide-y divide-[#e4e9e6]">
                {phones.map((phone) => (
                  <a className="flex items-start gap-4 py-5 first:pt-0 last:pb-0" href={`tel:${phone.replace(/[^+\d]/g, "")}`} key={phone}>
                    <DetailIcon name="phone" />
                    <span className="min-w-0 break-words">
                      <span className="block text-sm text-[#59635e]">Phone</span>
                      <span className="mt-1 block text-base font-medium text-[#171d1b]">{phone}</span>
                    </span>
                  </a>
                ))}
                {emails.map((email) => (
                  <a className="flex items-start gap-4 py-5 first:pt-0 last:pb-0" href={`mailto:${email}`} key={email}>
                    <DetailIcon name="email" />
                    <span className="min-w-0 break-words">
                      <span className="block text-sm text-[#59635e]">Email</span>
                      <span className="mt-1 block text-base font-medium text-[#171d1b]">{email}</span>
                    </span>
                  </a>
                ))}
                {address ? (
                  <div className="flex items-start gap-4 py-5 last:pb-0">
                    <DetailIcon name="address" />
                    <address className="min-w-0 not-italic">
                      <span className="block text-sm text-[#59635e]">Office address</span>
                      <span className="mt-1 block text-base font-medium leading-7 text-[#171d1b]">{address}</span>
                    </address>
                  </div>
                ) : null}
              </div>

              {!phones.length && !emails.length && !address ? (
                <p className="mt-5 text-sm leading-6 text-[#59635e]">
                  Please use the enquiry form to contact Sankalp Holidays.
                </p>
              ) : null}
            </section>

            <section aria-labelledby="after-enquiry-title" className="rounded-2xl border border-[#d2d8d4] bg-[#eff5f1] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-medium leading-tight text-[#002920]" id="after-enquiry-title">
                After you enquire
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#414845]">
                Your request is saved for the team to review and follow up using the contact details you provide.
              </p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
