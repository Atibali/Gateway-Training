import type { Request, Response, NextFunction } from "express";
import { AppError } from "./AppError";
import type { UserRole } from "../models/User";

export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError("Access denied", 403));
    }

    return next();
  };
}
