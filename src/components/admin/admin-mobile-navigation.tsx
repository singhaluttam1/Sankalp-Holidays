"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { AdminRole } from "../../modules/auth/types/admin-user";
import { AdminNavigation } from "./admin-navigation";

export function AdminMobileNavigation({
  role,
  brand,
}: {
  role: AdminRole;
  brand: ReactNode;
}) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div className="relative lg:hidden">
      <button
        aria-controls="admin-mobile-navigation-panel"
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close admin navigation menu" : "Open admin navigation menu"}
        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#c7d0cb] px-3 text-sm font-semibold text-[#183f35] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183f35]"
        onClick={() => setIsOpen((open) => !open)}
        type="button"
      >
        <span aria-hidden="true" className="grid gap-1">
          <span className="h-0.5 w-4 rounded bg-current" />
          <span className="h-0.5 w-4 rounded bg-current" />
          <span className="h-0.5 w-4 rounded bg-current" />
        </span>
        Menu
      </button>
      {isOpen ? (
        <div
          className="absolute left-0 top-[calc(100%+0.6rem)] z-40 max-h-[min(80vh,34rem)] w-[min(19rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-[#c7d0cb] bg-white p-3 shadow-xl"
          id="admin-mobile-navigation-panel"
        >
          {brand}
          <div className="mt-4">
            <AdminNavigation onNavigate={closeMenu} role={role} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
