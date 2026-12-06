export type DashboardActivity = {
  id: string;
  action: string;
  entityType: string;
  createdAt: string;
};

export type AdminDashboardOverview = {
  databaseConnected: true;
  counts: {
    packages: number;
    destinations: number;
    enquiries: number;
    pendingEnquiries: number;
    reviews: number;
    pendingReviews: number;
  };
  recentActivity: DashboardActivity[];
};
