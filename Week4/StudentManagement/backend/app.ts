import cors from "cors";
import express from "express";
import morgan from "morgan";
import { AppError } from "./middleware/AppError";
import { errorHandler } from "./middleware/errorMiddleware";
import authRoutes from "./routes/authRoutes";
import studentRoutes from "./routes/studentRoutes";

export function createApp() {
  const app = express();
  app.use(morgan("tiny"));
  app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173" }));
  app.use(express.json());
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/auth", authRoutes);
  app.use("/api/students", studentRoutes);
  app.use("/api", (_req, _res, next) => next(new AppError("API route not found", 404)));
  app.use(errorHandler);
  return app;
}
