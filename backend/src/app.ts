import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { globalErrorHandler } from "./middlewares/error.middleware.js";
import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import apiRouter from "./routes/index.js";

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, "");
}

export function buildAllowedOrigins(): Set<string> {
  const configured = env.CORS_ORIGIN.split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

  return new Set<string>([
    ...configured,
    "https://skillnest-platform-one.vercel.app",
  ]);
}

export function createApp(): Express {
  const app = express();
  const allowedOrigins = buildAllowedOrigins();

  app.use(helmet());
  app.use(
    cors({
      origin(requestOrigin, callback) {
        if (!requestOrigin) {
          callback(null, true);
          return;
        }
        const normalized = normalizeOrigin(requestOrigin);
        if (allowedOrigins.has(normalized)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: "64kb" }));

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      service: "SkillNest API",
      version: "1.0.0",
      docs: "/api/v1/health",
    });
  });

  app.use("/api/v1", apiRouter);

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}
