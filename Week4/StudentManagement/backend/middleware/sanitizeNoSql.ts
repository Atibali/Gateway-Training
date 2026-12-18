import type { RequestHandler } from "express";
import { AppError } from "./AppError";

function hasUnsafeMongoKey(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some(hasUnsafeMongoKey);
  }

  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".") || /\[\$/.test(key)) {
        return true;
      }
      if (hasUnsafeMongoKey(nested)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Rejects request bodies or query objects containing MongoDB operator keys ($...)
 * or dot-notation keys (.) to prevent NoSQL operator injection.
 */
export const rejectNoSqlInjection: RequestHandler = (req, _res, next) => {
  if (hasUnsafeMongoKey(req.body) || hasUnsafeMongoKey(req.query)) {
    return next(new AppError("Invalid characters in request input", 400));
  }
  return next();
};
