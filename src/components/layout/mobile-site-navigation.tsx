"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { TourNavigationGroup } from "@/config/site-content";
import { MobileTourNavigationLinks } from "@/components/layout/tour-navigation";
import { ButtonLink } from "@/components/ui/button-link";

export function MobileSiteNavigation({ groups }: { groups: TourNavigationGroup[] }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const navigationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    function closeOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !navigationRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div className="mobile-navigation relative flex items-center gap-2 lg:hidden" ref={navigationRef}>
      <ButtonLink
        className="min-h-11 px-3 py-2 text-xs sm:px-4 sm:text-sm"
        href="/contact#enquiry-form"
        variant="primary"
      >
        Plan your trip <span aria-hidden="true">↗</span>
      </ButtonLink>
      <button
        aria-controls="mobile-site-navigation-panel"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        className="mobile-navigation__toggle"
        onClick={() => setIsOpen((open) => !open)}
        type="button"
      >
        <span>Menu</span>
        <span aria-hidden="true" className="menu-mark">
          <span />
          <span />
        </span>
      </button>
      {isOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="mobile-navigation__panel absolute right-0 top-[calc(100%+12px)] z-50 w-[min(90vw,380px)] rounded-3xl border border-ink/10 bg-canvas p-3 shadow-2xl"
          id="mobile-site-navigation-panel"
        >
          <MobileTourNavigationLinks groups={groups} onNavigate={closeMenu} />
        </nav>
      ) : null}
    </div>
  );
}
