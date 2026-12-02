import type { RequestHandler } from "express";
import { z } from "zod";
import { AppError } from "./AppError";

export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.length ? issue.path.map(String).join(".") : "body",
        message: issue.message,
      }));
      return next(new AppError("Validation failed", 400, errors));
    }

    req.body = result.data;
    return next();
  };
}
