"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AdminRole } from "../../modules/auth/types/admin-user";
import { hasAdminPermission, type AdminPermission } from "../../lib/auth/permissions";
import { AdminIcon, type AdminIconName } from "./admin-icon";

type NavigationItem = {
  label: string;
  icon: AdminIconName;
  permission: AdminPermission;
  href: string;
};

const navigationItems: NavigationItem[] = [
  { label: "Dashboard", icon: "dashboard", permission: "dashboard:read", href: "/admin" },
  { label: "Packages", icon: "package", permission: "content:manage", href: "/admin/packages" },
  { label: "Destinations", icon: "destination", permission: "content:manage", href: "/admin/destinations" },
  { label: "Enquiries", icon: "enquiry", permission: "enquiries:manage", href: "/admin/enquiries" },
  { label: "Reviews", icon: "review", permission: "reviews:moderate", href: "/admin/reviews" },
  { label: "Gallery", icon: "gallery", permission: "content:manage", href: "/admin/gallery" },
  { label: "Offers", icon: "offer", permission: "content:manage", href: "/admin/offers" },
  { label: "Blog", icon: "blog", permission: "content:manage", href: "/admin/blog" },
  { label: "Site Settings", icon: "settings", permission: "settings:manage", href: "/admin/settings" },
  { label: "Audit Log", icon: "history", permission: "audit:read", href: "/admin/audit-logs" },
];

export function AdminNavigation({
  role,
  onNavigate,
}: {
  role: AdminRole;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation" className="space-y-1.5">
      {navigationItems
        .filter((item) => hasAdminPermission(role, item.permission))
        .map((item) => {
          const isCurrent = item.href === "/admin"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              aria-current={isCurrent ? "page" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-r-xl border-l-[3px] px-4 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#183f35] ${
                isCurrent
                  ? "border-[#183f35] bg-[#e9efec] font-semibold text-[#002920]"
                  : "border-transparent text-[#54605a] hover:bg-white/70 hover:text-[#002920]"
              }`}
              href={item.href}
              key={item.href}
              onClick={onNavigate}
            >
              <AdminIcon className="size-5 shrink-0" name={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
    </nav>
  );
}
