import type { Metadata } from "next";
import { AdminDashboard } from "../../../components/admin/admin-dashboard";
import { getAdminDashboardOverview } from "../../../modules/dashboard/services/dashboard.service";
import type { AdminDashboardOverview } from "../../../modules/dashboard/types/dashboard";
import { requireAdminPagePermission } from "../../../lib/auth/admin-access";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  await requireAdminPagePermission("dashboard:read");
  let summary: AdminDashboardOverview | null = null;

  try {
    summary = await getAdminDashboardOverview();
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`[Admin Dashboard] Overview load failed (${errorName}).`);
  }

  return <AdminDashboard summary={summary} />;
}
