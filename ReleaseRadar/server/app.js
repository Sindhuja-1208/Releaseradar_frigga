
import cors from "cors";
import express from "express";
import { getDatabaseStatus } from "./services/databaseStatus.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { createAuthRoutes } from "./routes/authRoutes.js";
import { createHealthRoutes } from "./routes/healthRoutes.js";
import { createReleaseRoutes } from "./routes/releaseRoutes.js";
import { createAuthService } from "./services/authService.js";
import { createReleaseService } from "./services/releaseService.js";

function getAllowedOrigins(value = process.env.CORS_ORIGIN) {
  return (value ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function createApp({
  readDatabaseStatus = getDatabaseStatus,
  authService = createAuthService(),
  releaseService = createReleaseService(),
} = {}) {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  app.use(
    cors({
      origin(origin, callback) {
        callback(null, !origin || allowedOrigins.includes(origin));
      },
    }),
  );

  app.use(express.json());

  app.use("/api/health", createHealthRoutes(readDatabaseStatus));
  app.use("/api/auth", createAuthRoutes(authService));
  app.use("/api/releases", createReleaseRoutes(authService, releaseService));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
