import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { seedDatabaseIfEmpty } from "./seed/seedData.js";

interface NodeErrnoException extends Error {
  code?: string;
}

async function bootstrap(): Promise<void> {
  await connectDatabase(env.MONGO_URI);
  console.log("Connected to MongoDB");

  if (env.AUTO_SEED) {
    await seedDatabaseIfEmpty();
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`SkillNest API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  server.on("error", async (err: NodeErrnoException) => {
    if (err.code === "EADDRINUSE") {
      console.error(
        `Port ${env.PORT} is already in use. Change PORT in backend/.env or stop the conflicting process.`
      );
    } else {
      console.error("HTTP server error:", err);
    }
    await disconnectDatabase();
    process.exit(1);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch((err: unknown) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
