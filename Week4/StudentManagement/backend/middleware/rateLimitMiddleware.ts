import { rateLimit, type Options, type RateLimitRequestHandler } from "express-rate-limit";
import { logger } from "../config/logger";

export type RateLimiterOverrides = Partial<
  Pick<Options, "windowMs" | "limit" | "skipSuccessfulRequests" | "skip">
>;

function buildRateLimitHandler(message: string): Options["handler"] {
  return (req, res, _next, options) => {
    logger.warn({ ip: req.ip, path: req.originalUrl, statusCode: options.statusCode }, message);
    res.status(options.statusCode).json({
      success: false,
      message,
      statusCode: options.statusCode,
    });
  };
}

/**
 * General API rate limiter applied to /api routes (excluding /api/health).
 */
export function createApiRateLimiter(overrides: RateLimiterOverrides = {}): RateLimitRequestHandler {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: buildRateLimitHandler("Too many requests, please try again later"),
    ...overrides,
  });
}

/**
 * Stricter rate limiter for login attempts to mitigate credential-stuffing and brute-force attacks.
 */
export function createAuthRateLimiter(overrides: RateLimiterOverrides = {}): RateLimitRequestHandler {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: buildRateLimitHandler("Too many login attempts, please try again later"),
    ...overrides,
  });
}
