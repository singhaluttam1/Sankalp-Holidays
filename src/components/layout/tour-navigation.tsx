"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { primaryNavigation, tourNavigationGroups, type TourNavigationGroup } from "@/config/site-content";

function Chevron({ expanded = false }: { expanded?: boolean }) {
  return (
    <svg aria-hidden="true" className={`tour-nav-chevron${expanded ? " is-expanded" : ""}`} fill="none" viewBox="0 0 12 12">
      <path d="m2.25 4.5 3.75 3 3.75-3" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  );
}

function NavigationGroup({
  group,
  open,
  onToggle,
  onHoverOpen,
  onNavigate,
  mobile = false,
}: {
  group: TourNavigationGroup;
  open: boolean;
  onToggle: () => void;
  onHoverOpen?: () => void;
  onHoverClose?: () => void;
  onNavigate: () => void;
  mobile?: boolean;
}) {
  const menuId = `${mobile ? "mobile" : "desktop"}-${group.id}-destinations`;
  return (
    <div
      className={mobile ? "mobile-tour-nav-group" : "desktop-tour-nav-group"}
      onMouseEnter={onHoverOpen}
    >
      <button
        aria-controls={menuId}
        aria-expanded={open}
        className={mobile ? "mobile-nav-link mobile-nav-link--toggle" : "desktop-nav-link desktop-tour-nav-trigger"}
        onClick={onToggle}
        type="button"
      >
        <span>{group.label}</span>
        <Chevron expanded={open} />
      </button>
      {open ? (
        <div className={mobile ? "mobile-tour-nav-panel" : "desktop-tour-nav-panel"} id={menuId}>
          <Link className={mobile ? "mobile-tour-nav-all" : "desktop-tour-nav-all"} href={group.href} onClick={onNavigate}>
            Explore all {group.label.toLowerCase()}
            <span aria-hidden="true">↗</span>
          </Link>
          {group.destinations.length ? (
            <ul className={mobile ? "mobile-tour-nav-list" : "desktop-tour-nav-list"}>
              {group.destinations.map((destination) => (
                <li key={destination.slug}>
                  <Link href={`/destinations/${destination.slug}`} onClick={onNavigate}>
                    {destination.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="tour-nav-empty">Destinations will appear here when published.</p>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function DesktopTourNavigation({ groups }: { groups: TourNavigationGroup[] }) {
  const [openGroup, setOpenGroup] = useState<TourNavigationGroup["id"] | null>(null);
  const navigationRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    setOpenGroup(null);
  }, [pathname]);

  useEffect(() => {
    if (!openGroup) return;

    function closeOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !navigationRef.current?.contains(event.target)) {
        setOpenGroup(null);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenGroup(null);
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openGroup]);

  function groupFor(href: string) {
    return groups.find((group) => group.href === href);
  }

  return (
    <nav
      aria-label="Primary navigation"
      className="desktop-site-navigation hidden items-center gap-3 lg:flex xl:gap-4"
      ref={navigationRef}
    >
      {primaryNavigation.map((item) => {
        const group = groupFor(item.href);
        if (group) {
          return (
            <NavigationGroup
              group={group}
              key={group.id}
              onNavigate={() => setOpenGroup(null)}
              onHoverOpen={() => setOpenGroup(group.id)}
              onToggle={() => setOpenGroup(group.id)}
              open={openGroup === group.id}
            />
          );
        }
        return (
          <Link
            className="desktop-nav-link"
            href={item.href}
            key={item.label}
            onMouseEnter={() => setOpenGroup(null)}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileTourNavigationLinks({
  groups,
  onNavigate,
}: {
  groups: TourNavigationGroup[];
  onNavigate: () => void;
}) {
  const [openGroup, setOpenGroup] = useState<TourNavigationGroup["id"] | null>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!openGroup) return;

    function closeOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !linksRef.current?.contains(event.target)) {
        setOpenGroup(null);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenGroup(null);
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openGroup]);
  const groupFor = (href: string) => groups.find((group) => group.href === href);

  return (
    <div className="mobile-tour-nav-links" ref={linksRef}>
      {primaryNavigation.map((item) => {
        const group = groupFor(item.href);
        if (group) {
          return (
            <NavigationGroup
              group={group}
              key={group.id}
              mobile
              onNavigate={onNavigate}
              onToggle={() => setOpenGroup((current) => current === group.id ? null : group.id)}
              open={openGroup === group.id}
            />
          );
        }
        return <Link className="mobile-nav-link" href={item.href} key={item.label} onClick={onNavigate}>{item.label}</Link>;
      })}
    </div>
  );
}
