import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { AppError } from "./AppError";
import type { UserRole } from "../models/User";

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; role: UserRole };
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return next(new AppError("Authentication required", 401));
  }

  const token = authHeader.slice("Bearer ".length);

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next(new Error("JWT_SECRET is not configured"));
  }

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    return next(new AppError("Invalid or expired token", 401));
  }

  if (
    typeof decoded === "string" ||
    typeof decoded.id !== "string" ||
    !["Admin", "Teacher", "Student"].includes(String(decoded.role))
  ) {
    return next(new AppError("Invalid or expired token", 401));
  }

  req.user = { id: decoded.id, role: decoded.role as UserRole };
  return next();
};