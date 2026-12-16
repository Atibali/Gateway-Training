import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { UserRole } from "../models/User";
import { AppError } from "./AppError";

export { authorize } from "./roleMiddleware";

export interface AuthorizeOwnerOrRoleOptions<TResource extends object> {
  /** Roles permitted to attempt this operation (checked before loading the resource). */
  allowedRoles: readonly UserRole[];
  /** Roles that may access or modify the resource regardless of ownership (e.g., ["Admin"]). */
  bypassRoles?: readonly UserRole[];
  /** Loads the target resource. Return null or undefined when the record does not exist. */
  loadResource: (req: Request, res: Response) => Promise<TResource | null | undefined>;
  /** Returns the owning user ID for the loaded resource, or null/undefined if unowned. */
  getOwnerId: (resource: TResource) => string | null | undefined;
  /**
   * HTTP status when an allowed-role user fails the ownership check:
   * - 403 (default): use when the caller is already permitted to know the resource exists.
   * - 404: use when revealing that another user's resource exists would leak sensitive IDs (IDOR protection).
   */
  unauthorizedStatus?: 403 | 404;
  /** Error message when unauthorizedStatus is 403. */
  forbiddenMessage?: string;
  /** Error message when the resource is missing or concealed via 404. */
  notFoundMessage?: string;
  /** Optional hook to store the loaded resource on res.locals for downstream handlers. */
  attachResource?: (res: Response, resource: TResource) => void;
}

/**
 * Enforces role-based and resource-ownership authorization with explicit 403 vs 404 semantics:
 * 1. Missing auth -> 401
 * 2. Disallowed role (checked before DB lookup) -> 403
 * 3. Missing resource -> 404
 * 4. Bypass role or resource owner -> next()
 * 5. Non-owner -> 403 (explicit denial) or 404 (existence hiding)
 */
export function authorizeOwnerOrRole<TResource extends object>(
  options: AuthorizeOwnerOrRoleOptions<TResource>
): RequestHandler {
  const {
    allowedRoles,
    bypassRoles = [],
    loadResource,
    getOwnerId,
    unauthorizedStatus = 403,
    forbiddenMessage = "Access denied",
    notFoundMessage = "Resource not found",
    attachResource,
  } = options;

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return next(new AppError("Authentication required", 401));
      }

      // Reject disallowed roles before querying the database so they cannot probe IDs.
      if (!allowedRoles.includes(req.user.role)) {
        return next(new AppError("Access denied", 403));
      }

      const resource = await loadResource(req, res);
      if (resource == null) {
        return next(new AppError(notFoundMessage, 404));
      }

      if (bypassRoles.includes(req.user.role)) {
        attachResource?.(res, resource);
        return next();
      }

      const ownerId = getOwnerId(resource);
      if (ownerId && ownerId === req.user.id) {
        attachResource?.(res, resource);
        return next();
      }

      if (unauthorizedStatus === 404) {
        return next(new AppError(notFoundMessage, 404));
      }

      return next(new AppError(forbiddenMessage, 403));
    } catch (error) {
      return next(error);
    }
  };
}
