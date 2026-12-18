import mongoose from 'mongoose';

/**
 * Connects to MongoDB. The caller decides how to react to failures so the
 * HTTP server never starts without a working database connection.
 */
export async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }

  mongoose.set('strictQuery', true);

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
  return connection;
}

export async function disconnectDB() {
  await mongoose.connection.close();
}
