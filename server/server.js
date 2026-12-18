import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import app from './app.js';

async function startServer() {
  try {
    await connectDB();
  } catch (error) {
    console.error(`Failed to connect to MongoDB: ${error.message}`);
    console.error('Check that MongoDB is running and MONGODB_URI in server/.env is correct.');
    process.exit(1);
  }

  const server = app.listen(env.port, () => {
    console.log(`TaskFlow API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      const { disconnectDB } = await import('./config/db.js');
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  // Never let an unhandled rejection leave the API in an unknown state.
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled rejection:', reason);
    server.close(() => process.exit(1));
  });
}

startServer();
