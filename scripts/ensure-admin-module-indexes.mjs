import mongoose from "mongoose";

try {
  if (typeof process.loadEnvFile === "function") {
    for (const envFile of [".env.local", ".env"]) {
      try { process.loadEnvFile(envFile); } catch (error) { if (error?.code !== "ENOENT") throw error; }
    }
  }
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || /<[^>]+>/.test(uri)) throw new Error("Set a real MONGODB_URI before provisioning admin collections.");
  await mongoose.connect(uri, { dbName: process.env.MONGODB_DATABASE || "sankalp_holidays" });
  const database = mongoose.connection.db;
  if (!database) throw new Error("MongoDB connection did not expose a database handle.");

  const indexes = [
    ["enquiries", { status: 1, createdAt: -1 }, { name: "enquiries_status_created_at" }],
    ["enquiries", { phone: 1, createdAt: -1 }, { name: "enquiries_phone_created_at" }],
    ["enquiries", { packageId: 1, createdAt: -1 }, { name: "enquiries_package_created_at" }],
    ["reviews", { packageId: 1, moderationStatus: 1, createdAt: -1 }, { name: "reviews_package_status_created_at" }],
    ["reviews", { moderationStatus: 1, createdAt: -1 }, { name: "reviews_status_created_at" }],
    ["reviews", { featured: 1, moderationStatus: 1 }, { name: "reviews_featured_status" }],
    ["gallery_items", { isPublished: 1, category: 1, sortOrder: 1 }, { name: "gallery_public_category_order" }],
    ["offers", { slug: 1 }, { name: "offers_slug_unique", unique: true }],
    ["offers", { status: 1, validFrom: 1, validUntil: 1 }, { name: "offers_status_validity" }],
    ["blog_posts", { slug: 1 }, { name: "blog_posts_slug_unique", unique: true }],
    ["blog_posts", { status: 1, publishedAt: -1 }, { name: "blog_posts_status_published_at" }],
    ["site_settings", { key: 1 }, { name: "site_settings_key_unique", unique: true }],
    ["admin_audit_logs", { entityType: 1, entityId: 1, createdAt: -1 }, { name: "admin_audit_entity_created_at" }],
    ["admin_audit_logs", { createdAt: -1 }, { name: "admin_audit_created_at" }],
  ];

  for (const [collection, key, options] of indexes) {
    await database.collection(collection).createIndex(key, options);
  }
  console.log(`Provisioned ${indexes.length} admin module indexes. No documents were inserted or changed.`);
} catch (error) {
  const message = error instanceof Error ? error.message : "Unknown MongoDB setup error.";
  console.error(`Admin index provisioning failed: ${message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
