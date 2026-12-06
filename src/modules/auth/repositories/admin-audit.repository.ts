import mongoose from "mongoose";
import { connectToDatabase } from "../../../lib/db/mongoose";
import type { DashboardActivity } from "../../dashboard/types/dashboard";
import type { CurrentAdmin } from "../../../lib/auth/current-admin";
import { AdminAuditLogModel } from "../models/admin-audit-log.model";

type AuditActivityDocument = {
  action?: string;
  entityType?: string;
  createdAt?: Date;
};

export async function readRecentAdminActivity(): Promise<DashboardActivity[]> {
  await connectToDatabase();
  const database = mongoose.connection.db;
  if (!database) {
    throw new Error("MongoDB connection did not expose a database handle.");
  }

  const activityDocuments = await database
    .collection<AuditActivityDocument>("admin_audit_logs")
    .find({})
    .sort({ createdAt: -1, _id: -1 })
    .limit(8)
    .project({ action: 1, entityType: 1, createdAt: 1 })
    .toArray();

  return activityDocuments.flatMap((document) => {
    if (
      typeof document.action !== "string" ||
      typeof document.entityType !== "string" ||
      !(document.createdAt instanceof Date) ||
      Number.isNaN(document.createdAt.getTime())
    ) {
      return [];
    }

    return [
      {
        id: document._id.toString(),
        action: document.action,
        entityType: document.entityType,
        createdAt: document.createdAt.toISOString(),
      },
    ];
  });
}

export async function listAdminAuditLogs(options: { page: number; limit: number; entityType?: string }) {
  await connectToDatabase();
  const filter = options.entityType ? { entityType: options.entityType } : {};
  const [items, total] = await Promise.all([
    AdminAuditLogModel.find(filter)
      .select("adminUserId action entityType entityId summary createdAt")
      .populate({ path: "adminUserId", select: "name email" })
      .sort({ createdAt: -1, _id: -1 })
      .skip((options.page - 1) * options.limit)
      .limit(options.limit)
      .lean()
      .exec(),
    AdminAuditLogModel.countDocuments(filter).exec(),
  ]);
  return { items, total };
}

export async function writeAdminAuditLog(input: {
  actor: CurrentAdmin;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
}) {
  await connectToDatabase();
  return AdminAuditLogModel.create({
    adminUserId: new mongoose.Types.ObjectId(input.actor.id),
    action: input.action,
    entityType: input.entityType,
    ...(input.entityId ? { entityId: input.entityId } : {}),
    summary: input.summary,
  });
}
