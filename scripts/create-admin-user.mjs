import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import mongoose from "mongoose";

const scrypt = promisify(scryptCallback);
const COST = 16_384;
const BLOCK_SIZE = 8;
const PARALLELIZATION = 1;
const KEY_BYTES = 64;
const MAX_MEMORY_BYTES = 64 * 1024 * 1024;

class SetupInputError extends Error {}

function requiredEnvironment(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new SetupInputError(`${name} must be set for the one-time admin setup command.`);
  }
  return value;
}

async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, KEY_BYTES, {
    N: COST,
    r: BLOCK_SIZE,
    p: PARALLELIZATION,
    maxmem: MAX_MEMORY_BYTES,
  });

  return [
    "scrypt",
    COST,
    BLOCK_SIZE,
    PARALLELIZATION,
    salt.toString("base64"),
    key.toString("base64"),
  ].join("$");
}

async function createFirstAdmin() {
  const uri = requiredEnvironment("MONGODB_URI");
  if (/<[^>]+>/.test(uri)) {
    throw new SetupInputError("MONGODB_URI still contains placeholder text.");
  }

  const name = requiredEnvironment("ADMIN_NAME");
  const email = requiredEnvironment("ADMIN_EMAIL").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!password) {
    throw new SetupInputError("ADMIN_PASSWORD must be set for the one-time admin setup command.");
  }
  if (name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new SetupInputError("Provide a valid admin name and email address.");
  }
  if (password.length < 14 || password.length > 128) {
    throw new SetupInputError("ADMIN_PASSWORD must contain between 14 and 128 characters.");
  }

  await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DATABASE || "sankalp_holidays",
  });

  const database = mongoose.connection.db;
  if (!database) {
    throw new SetupInputError("MongoDB connection did not expose a database handle.");
  }

  const collection = database.collection("admin_users");
  await collection.createIndex({ email: 1 }, { unique: true, name: "admin_users_email_unique" });

  if ((await collection.countDocuments({})) > 0) {
    throw new SetupInputError("Admin accounts already exist; initial-admin setup was stopped.");
  }

  const now = new Date();
  await collection.insertOne({
    name,
    email,
    passwordHash: await hashPassword(password),
    role: "super_admin",
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  console.log("Initial super_admin account created. Remove the bootstrap credentials from the environment.");
}

try {
  await createFirstAdmin();
} catch (error) {
  if (error instanceof SetupInputError) {
    console.error(`Initial admin setup failed: ${error.message}`);
  } else {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(`Initial admin setup failed (${errorName}). Check MongoDB connectivity and the required environment.`);
  }
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
