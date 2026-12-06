import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { AdminRole } from "../../modules/auth/types/admin-user";
import type { CurrentAdmin } from "../../lib/auth/current-admin";
import { AdminIcon, type AdminIconName } from "./admin-icon";
import { SignOutForm } from "./sign-out-form";
import { AdminNavigation } from "./admin-navigation";
import { AdminMobileNavigation } from "./admin-mobile-navigation";

function AdminBrand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${compact ? "" : "px-7 py-7"}`}>
      <span className="grid size-14 shrink-0 place-items-center rounded-xl border border-[#d2d8d4] bg-white p-1.5">
        <Image
          alt="Sankalp Holidays logo"
          className="h-full w-full object-contain"
          height={52}
          priority
          src="/icons/sankalp-holidays-logo.jpg"
          width={62}
        />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[1.55rem] leading-[1.05] text-[#002920]">
          Sankalp Holidays
        </span>
        <span className="mt-1 block text-xs text-[#54605a]">Admin Portal</span>
      </span>
    </div>
  );
}

function formatRole(role: AdminRole): string {
  return role.replaceAll("_", " ");
}

export function AdminShell({
  admin,
  children,
}: {
  admin: CurrentAdmin;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f5fbf7] text-[#171d1b]">
      <a
        className="skip-link z-50"
        href="#main-content"
      >
        Skip to admin content
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#c7d0cb] bg-[#eff5f1] lg:flex">
        <AdminBrand />
        <div className="px-4 pt-5">
          <AdminNavigation role={admin.role} />
        </div>
        <div className="mt-auto border-t border-[#d2d8d4] px-7 py-6">
          <p className="text-sm font-semibold text-[#414845]">Operations Portal</p>
          <p className="mt-1 text-xs text-[#78817c]">Authorized personnel only</p>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex min-h-[76px] items-center justify-between border-b border-[#c7d0cb] bg-[#f5fbf7]/95 px-4 backdrop-blur sm:px-7 lg:px-10">
          <div className="flex items-center gap-3">
            <AdminMobileNavigation
              brand={<AdminBrand compact />}
              role={admin.role}
            />
            <div className="flex items-center gap-2 text-sm font-semibold text-[#414845]">
              <AdminIcon className="size-5 text-[#546252]" name="account" />
              <span>{admin.name}</span>
              <span className="hidden rounded-full bg-[#e9efec] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#546252] sm:inline-flex">
                {formatRole(admin.role)}
              </span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-[#54605a] md:block">{admin.email}</span>
            <SignOutForm />
          </div>
        </header>
        <main id="main-content" className="mx-auto w-full max-w-[1360px] px-4 py-7 sm:px-7 sm:py-9 xl:px-10 xl:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
