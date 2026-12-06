import mongoose from "mongoose";
import { connectToDatabase } from "../../../lib/db/mongoose";

export type EnquiryDashboardCounts = {
  total: number;
  pending: number;
};

export async function countAdminEnquiriesForDashboard(): Promise<EnquiryDashboardCounts> {
  await connectToDatabase();
  const database = mongoose.connection.db;
  if (!database) {
    throw new Error("MongoDB connection did not expose a database handle.");
  }

  const enquiries = database.collection("enquiries");
  const [total, pending] = await Promise.all([
    enquiries.countDocuments({}),
    enquiries.countDocuments({ status: { $in: ["new", "follow_up_required"] } }),
  ]);

  return { total, pending };
}
