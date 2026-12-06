import mongoose from "mongoose";
import { connectToDatabase } from "../../../lib/db/mongoose";

export type ReviewDashboardCounts = {
  total: number;
  pending: number;
};

export async function countAdminReviewsForDashboard(): Promise<ReviewDashboardCounts> {
  await connectToDatabase();
  const database = mongoose.connection.db;
  if (!database) {
    throw new Error("MongoDB connection did not expose a database handle.");
  }

  const reviews = database.collection("reviews");
  const [total, pending] = await Promise.all([
    reviews.countDocuments({}),
    reviews.countDocuments({ moderationStatus: "pending" }),
  ]);

  return { total, pending };
}
