import { connectToDatabase } from "../../../lib/db/mongoose";
import { AdminUserModel } from "../models/admin-user.model";
import { hashAdminPassword, verifyAdminPassword } from "./password-hash";
import type { AdminRole } from "../types/admin-user";

const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_LENGTH = 128;

export type AuthenticatedAdmin = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
};

function isValidEmail(value: string): boolean {
  return value.length <= MAX_EMAIL_LENGTH && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function authenticateAdmin(
  emailInput: unknown,
  passwordInput: unknown,
): Promise<AuthenticatedAdmin | null> {
  if (
    typeof emailInput !== "string" ||
    typeof passwordInput !== "string" ||
    passwordInput.length === 0 ||
    passwordInput.length > MAX_PASSWORD_LENGTH
  ) {
    return null;
  }

  const email = emailInput.trim().toLowerCase();
  if (!isValidEmail(email)) {
    await hashAdminPassword("invalid-admin-account");
    return null;
  }

  await connectToDatabase();
  const account = await AdminUserModel.findOne({ email })
    .select("+passwordHash")
    .lean()
    .exec();

  if (!account || !account.isActive) {
    await hashAdminPassword("invalid-admin-account");
    return null;
  }

  const passwordMatches = await verifyAdminPassword(passwordInput, account.passwordHash);
  if (!passwordMatches) {
    return null;
  }

  const lastLoginAt = new Date();
  await AdminUserModel.updateOne({ _id: account._id, isActive: true }, { $set: { lastLoginAt } })
    .exec();

  return {
    id: account._id.toString(),
    name: account.name,
    email: account.email,
    role: account.role,
  };
}
