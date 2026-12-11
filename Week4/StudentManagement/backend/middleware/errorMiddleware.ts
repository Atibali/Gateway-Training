import type { ErrorRequestHandler } from "express";
import { MulterError } from "multer";
import { logger } from "../config/logger";
import { AppError } from "./AppError";

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const isDuplicateKeyError =
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000;
  const isMalformedJson =
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.parse.failed";

  if (error instanceof MulterError) {
    const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    const message = error.code === "LIMIT_FILE_SIZE"
      ? "Document must be 5 MB or smaller"
      : "Invalid document upload";
    logger.warn({ err: error, statusCode }, message);
    return res.status(statusCode).json({ success: false, message, statusCode });
  }

  if (error instanceof AppError && error.statusCode < 500) {
    logger.warn({ err: error, statusCode: error.statusCode }, error.message);
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      statusCode: error.statusCode,
      ...(error.errors ? { errors: error.errors } : {}),
    });
  }

  if (isMalformedJson) {
    logger.warn({ statusCode: 400 }, "Invalid JSON request body");
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
      statusCode: 400,
    });
  }

  if (isDuplicateKeyError) {
    logger.warn({ err: error, statusCode: 409 }, "Duplicate student or user email");
    return res.status(409).json({
      success: false,
      message: "A student or user with that email already exists",
      statusCode: 409,
    });
  }

  logger.error({ err: error }, "API request failed");
  return res.status(500).json({
    success: false,
    message: "Internal server error",
    statusCode: 500,
  });
};
