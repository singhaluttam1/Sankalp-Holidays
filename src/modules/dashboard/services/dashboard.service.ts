import { countDestinationsForAdminDashboard } from "../../destinations/repositories/destination.repository";
import { countAdminEnquiriesForDashboard } from "../../enquiries/repositories/dashboard.repository";
import { readRecentAdminActivity } from "../../auth/repositories/admin-audit.repository";
import { countPackagesForAdminDashboard } from "../../packages/repositories/package.repository";
import { countAdminReviewsForDashboard } from "../../reviews/repositories/dashboard.repository";
import type { AdminDashboardOverview } from "../types/dashboard";

export async function getAdminDashboardOverview(): Promise<AdminDashboardOverview> {
  const [packages, destinations, enquiries, reviews, recentActivity] = await Promise.all([
    countPackagesForAdminDashboard(),
    countDestinationsForAdminDashboard(),
    countAdminEnquiriesForDashboard(),
    countAdminReviewsForDashboard(),
    readRecentAdminActivity(),
  ]);

  return {
    databaseConnected: true,
    counts: {
      packages,
      destinations,
      enquiries: enquiries.total,
      pendingEnquiries: enquiries.pending,
      reviews: reviews.total,
      pendingReviews: reviews.pending,
    },
    recentActivity,
  };
}
