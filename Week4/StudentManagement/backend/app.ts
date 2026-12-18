import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { AppError } from "./middleware/AppError";
import { errorHandler } from "./middleware/errorMiddleware";
import {
  createApiRateLimiter,
  createAuthRateLimiter,
  type RateLimiterOverrides,
} from "./middleware/rateLimitMiddleware";
import { rejectNoSqlInjection } from "./middleware/sanitizeNoSql";
import authRoutes from "./routes/authRoutes";
import studentRoutes from "./routes/studentRoutes";

export interface CreateAppOptions {
  apiRateLimit?: RateLimiterOverrides;
  authRateLimit?: RateLimiterOverrides;
}

export function createApp(options: CreateAppOptions = {}) {
  const app = express();
  app.use(helmet());
  app.use(morgan("tiny"));
  app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
  app.use(express.json());
  app.use(rejectNoSqlInjection);
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api", createApiRateLimiter(options.apiRateLimit));
  app.use("/api/auth/login", createAuthRateLimiter(options.authRateLimit));
  app.use("/api/auth", authRoutes);
  app.use("/api/students", studentRoutes);
  app.use("/api", (_req, _res, next) => next(new AppError("API route not found", 404)));
  app.use(errorHandler);
  return app;
}
