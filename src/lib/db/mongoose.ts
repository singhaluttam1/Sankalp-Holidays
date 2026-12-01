import mongoose from "mongoose";

type MongooseCache = {
  connection: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

type GlobalWithMongooseCache = typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const globalWithCache = globalThis as GlobalWithMongooseCache;
const cache = (globalWithCache.mongooseCache ??= {
  connection: null,
  promise: null,
});

/** Connect to the configured database, reusing the connection during hot reloads. */
export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not set. Add it to the local environment.");
  }

  if (/<[^>]+>/.test(uri)) {
    throw new Error("MONGODB_URI still contains placeholder text.");
  }

  if (cache.connection?.connection.readyState === 1) {
    return cache.connection;
  }

  if (!cache.promise) {
    const databaseName = process.env.MONGODB_DATABASE || "sankalp_holidays";

    cache.promise = mongoose
      .connect(uri, { dbName: databaseName })
      .then((connection) => {
        cache.connection = connection;
        return connection;
      })
      .catch((error: unknown) => {
        cache.promise = null;
        throw error;
      });
  }

  return cache.promise;
}
