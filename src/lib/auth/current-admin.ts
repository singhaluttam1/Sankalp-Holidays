import { auth } from "../../auth";
import { connectToDatabase } from "../db/mongoose";
import { parseObjectId } from "../validation/object-id";
import { AdminUserModel } from "../../modules/auth/models/admin-user.model";
import { isAdminRole, type AdminRole } from "../../modules/auth/types/admin-user";

export type CurrentAdmin = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
};

export async function getCurrentAdmin(): Promise<CurrentAdmin | null> {
  const session = await auth();
  const userId = parseObjectId(session?.user?.id);
  if (!userId) {
    return null;
  }

  await connectToDatabase();
  const account = await AdminUserModel.findById(userId)
    .select("name email role isActive")
    .lean()
    .exec();

  if (!account || !account.isActive || !isAdminRole(account.role)) {
    return null;
  }

  return {
    id: account._id.toString(),
    name: account.name,
    email: account.email,
    role: account.role,
  };
}

export function isAdminAuthenticationConfigured(): boolean {
  const hasSecret = typeof process.env.AUTH_SECRET === "string" && process.env.AUTH_SECRET.length >= 32;
  const hasDatabase = Boolean(process.env.MONGODB_URI && !/<[^>]+>/.test(process.env.MONGODB_URI));
  const hostIsTrusted =
    process.env.NODE_ENV !== "production" ||
    process.env.AUTH_TRUST_HOST === "true" ||
    process.env.VERCEL === "1";

  return hasSecret && hasDatabase && hostIsTrusted;
}
