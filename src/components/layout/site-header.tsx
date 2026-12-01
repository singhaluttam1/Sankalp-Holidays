import Image from "next/image";
import Link from "next/link";
import { primaryNavigation } from "@/config/site-content";
import { ButtonLink } from "@/components/ui/button-link";

function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  return (
    <>
      {primaryNavigation.map((item) => (
        <Link
          className={mobile ? "mobile-nav-link" : "desktop-nav-link"}
          href={item.href}
          key={item.label}
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

export function SiteHeader() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b border-ink/10 bg-canvas/95 backdrop-blur-md">
        <div className="container-shell flex h-[76px] items-center justify-between gap-4 sm:h-[88px]">
          <Link
            aria-label="Sankalp Holidays home"
            className="brand-lockup shrink-0"
            href="/"
          >
            <Image
              alt="Sankalp Holidays"
              className="brand-lockup__logo"
              height={609}
              sizes="78px"
              src="/icons/sankalp-holidays-logo.jpg"
              width={720}
            />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-3 xl:flex 2xl:gap-5"
          >
            <NavigationLinks />
          </nav>

          <div className="hidden xl:block">
            <ButtonLink href="/#contact" variant="primary">
              Plan your trip <span aria-hidden="true">↗</span>
            </ButtonLink>
          </div>

          <details className="mobile-navigation relative xl:hidden">
            <summary aria-label="Toggle navigation menu">
              <span>Menu</span>
              <span aria-hidden="true" className="menu-mark">
                <span />
                <span />
              </span>
            </summary>
            <nav
              aria-label="Mobile navigation"
              className="mobile-navigation__panel absolute right-0 top-[calc(100%+12px)] z-50 w-[min(90vw,380px)] rounded-3xl border border-ink/10 bg-canvas p-3 shadow-2xl"
            >
              <NavigationLinks mobile />
              <ButtonLink
                className="mt-3 w-full"
                href="/#contact"
                variant="primary"
              >
                Plan your trip <span aria-hidden="true">↗</span>
              </ButtonLink>
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}
