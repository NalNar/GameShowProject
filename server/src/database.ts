import mongoose from 'mongoose';

let pendingConnection: ReturnType<typeof mongoose.connect> | null = null;

/**
 * Connect lazily for serverless environments. A warm Vercel instance reuses
 * its existing MongoDB connection instead of reconnecting on every request.
 */
export async function connectDatabase(): Promise<void> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is missing. Add the MongoDB Atlas connection string to Vercel environment variables.');
  }

  if (mongoose.connection.readyState === 1) return;

  if (!pendingConnection) {
    pendingConnection = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10_000,
      maxPoolSize: 5,
      minPoolSize: 0
    }).catch((error: unknown) => {
      pendingConnection = null;
      throw error;
    });
  }

  await pendingConnection;
}
