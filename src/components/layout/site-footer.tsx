import Image from "next/image";
import Link from "next/link";
import { company, footerNavigation, socialLinks } from "@/config/site-content";

export function SiteFooter() {
  return (
    <footer className="site-footer bg-brand text-white">
      <div className="container-shell grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-8 lg:py-20">
        <div className="max-w-sm">
          <Link aria-label="Sankalp Holidays home" className="footer-logo-lockup" href="/">
            <Image
              alt="Sankalp Holidays"
              height={609}
              sizes="88px"
              src="/icons/sankalp-holidays-logo.jpg"
              width={720}
            />
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-7 text-white/75">
            Travel, made personal. Share your plans with the team and request a
            quote for your dates.
          </p>
        </div>

        <div>
          <h2 className="footer-heading">Explore</h2>
          <ul className="footer-links">
            {footerNavigation.map((item) => (
              <li key={item.label}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Contact</h2>
          <ul className="footer-links">
            <li>
              <a href={company.phoneHref}>{company.phone}</a>
            </li>
            <li>
              <a href={company.emailHref}>{company.email}</a>
            </li>
            <li className="max-w-xs text-white/75">{company.address}</li>
          </ul>
        </div>

        <div>
          <h2 className="footer-heading">Follow along</h2>
          <ul className="footer-links">
            {socialLinks.map((item) => (
              <li key={item.label}>
                <a href={item.href} rel="noreferrer" target="_blank">
                  {item.label}
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
            <li>
              <a
                href={company.googleReviewsHref}
                rel="noreferrer"
                target="_blank"
              >
                Google reviews <span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container-shell flex flex-col gap-3 border-t border-white/15 py-5 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
        <p>{company.address}</p>
      </div>
    </footer>
  );
}
