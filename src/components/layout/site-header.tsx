import Image from "next/image";
import Link from "next/link";
import { getCompanyDisplayName, tourNavigationGroups } from "@/config/site-content";
import { ButtonLink } from "@/components/ui/button-link";
import { MobileSiteNavigation } from "@/components/layout/mobile-site-navigation";
import { DesktopTourNavigation } from "@/components/layout/tour-navigation";
import { getPublicSiteSettings } from "@/modules/settings/services/public-site-settings.service";
import { listPublishedDestinations } from "@/modules/destinations/services/destination.service";

export async function SiteHeader() {
  let settings: Awaited<ReturnType<typeof getPublicSiteSettings>> = null;
  try { settings = await getPublicSiteSettings(); } catch (error) { const errorName = error instanceof Error ? error.name : "UnknownError"; console.error(`[Site Header] Managed settings unavailable (${errorName}).`); }
  const logoUrl = settings?.logo?.url || "/icons/sankalp-holidays-logo.jpg";
  const navigationGroups = await Promise.all(tourNavigationGroups.map(async (group) => {
    try {
      const result = await listPublishedDestinations({ page: 1, limit: 50, category: group.category });
      return { ...group, destinations: result.data.map(({ name, slug }) => ({ name, slug })) };
    } catch (error) {
      const errorName = error instanceof Error ? error.name : "UnknownError";
      console.error(`[Site Header] ${group.category} destinations unavailable (${errorName}).`);
      return { ...group, destinations: [] };
    }
  }));
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="site-header fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-canvas/95 backdrop-blur-md">
        <div className="container-shell flex h-[76px] items-center justify-between gap-4 sm:h-20">
          <Link
            aria-label="Sankalp Holidays home"
            className="brand-lockup shrink-0"
            href="/"
          >
            <Image
              alt={getCompanyDisplayName(settings?.logo?.altText || settings?.companyName)}
              className="brand-lockup__logo"
              height={609}
              sizes="80px"
              src={logoUrl}
              unoptimized={logoUrl.startsWith("http")}
              width={720}
            />
          </Link>

          <DesktopTourNavigation groups={navigationGroups} />

          <div className="hidden lg:block">
            <ButtonLink href="/contact#enquiry-form" variant="primary">
              Plan your trip <span aria-hidden="true">↗</span>
            </ButtonLink>
          </div>

          <MobileSiteNavigation groups={navigationGroups} />
        </div>
      </header>
    </>
  );
}
