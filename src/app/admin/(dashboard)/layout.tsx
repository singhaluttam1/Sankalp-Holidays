import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminAccessState } from "../../../components/admin/admin-access-state";
import { AdminShell } from "../../../components/admin/admin-shell";
import { getCurrentAdmin, isAdminAuthenticationConfigured } from "../../../lib/auth/current-admin";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({ children }: Readonly<{ children: ReactNode }>) {
  if (!isAdminAuthenticationConfigured()) {
    return <AdminAccessState />;
  }

  let admin;
  try {
    admin = await getCurrentAdmin();
  } catch {
    return (
      <AdminAccessState
        message="Admin sign-in could not reach its data store. Try again later or contact the site administrator."
      />
    );
  }

  if (!admin) {
    redirect("/admin/sign-in");
  }

  return <AdminShell admin={admin}>{children}</AdminShell>;
}
