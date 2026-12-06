import Image from "next/image";
import Link from "next/link";
import { company, footerNavigation, getCompanyDisplayName, primaryNavigation, socialLinks } from "@/config/site-content";
import { getPublicSiteSettings } from "@/modules/settings/services/public-site-settings.service";

export async function SiteFooter() {
  let managed: Awaited<ReturnType<typeof getPublicSiteSettings>> = null;
  try {
    managed = await getPublicSiteSettings();
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Site Footer] Managed settings unavailable (${errorName}).`);
  }
  const siteName = getCompanyDisplayName(managed?.companyName);
  const description = managed?.description ?? "Travel, made personal. Share your plans with the team and request a quote for your dates.";
  const phones = managed ? managed.phones ?? [] : [company.phone];
  const emails = managed ? managed.emails ?? [] : [company.email];
  const address = managed ? managed.officeAddress : company.address;
  const configuredSocials = managed ? (managed.socialLinks ?? []).map((item) => ({ label: item.platform, href: item.url })) : socialLinks;
  const logoUrl = managed?.logo?.url || "/icons/sankalp-holidays-logo.jpg";
  return (
    <footer className="site-footer bg-brand text-white">
      <div className="container-shell grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-8 lg:py-20">
        <div className="max-w-sm">
          <Link aria-label="Sankalp Holidays home" className="footer-logo-lockup" href="/">
            <Image
              alt={getCompanyDisplayName(managed?.logo?.altText || siteName)}
              height={609}
              sizes="88px"
              src={logoUrl}
              unoptimized={logoUrl.startsWith("http")}
              width={720}
            />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-7 text-white/75">
            {description}
          </p>
        </div>

        <div>
          <h2 className="footer-heading">Quick links</h2>
          <ul className="footer-links">
            {footerNavigation.map((item) => (
              <li key={item.label}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Tour categories</h2>
          <ul className="footer-links">
            {primaryNavigation
              .filter((item) => item.href !== "/" && item.label !== "Contact Us" && item.label !== "About Us")
              .map((item) => (
                <li key={item.label}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Contact information</h2>
          <ul className="footer-links">
            {phones.map((phone) => <li key={phone}><a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a></li>)}
            {emails.map((email) => <li key={email}><a href={`mailto:${email}`}>{email}</a></li>)}
            {address ? <li className="max-w-xs text-white/75">{address}</li> : null}
          </ul>
          <h3 className="footer-heading mt-6">Follow along</h3>
          <ul className="footer-links">
            {configuredSocials.map((item) => (
              <li key={item.label}>
                <a href={item.href} rel="noreferrer" target="_blank">
                  {item.label}
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
            {!managed ? <li>
              <a
                href={company.googleReviewsHref}
                rel="noreferrer"
                target="_blank"
              >
                Google reviews <span aria-hidden="true">↗</span>
              </a>
            </li> : null}
          </ul>
        </div>
      </div>

      {managed?.footerContent ? <div className="container-shell border-t border-white/15 py-4 text-sm text-white/75">{managed.footerContent}</div> : null}
      <div className="container-shell flex flex-col gap-3 border-t border-white/15 py-5 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {siteName}. All rights reserved.</p>
        {address ? <p>{address}</p> : null}
      </div>
    </footer>
  );
}
