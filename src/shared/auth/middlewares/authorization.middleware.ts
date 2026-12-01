import type { RequestHandler } from "express";

import { AppError } from "../../errors/app-error.js";
import { HTTP_STATUS } from "../../constants/http-status.js";

type UserRole = "SUPER_ADMIN" | "ORG_ADMIN" | "REPORTING_MANAGER" | "EMPLOYEE";

export const authorizeRoles = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    // Authentication must happen before authorization.
    if (!req.auth) {
      throw new AppError(
        "Authentication required.",
        HTTP_STATUS.UNAUTHORIZED,
        "AUTHENTICATION_REQUIRED",
      );
    }

    // Check whether the authenticated user's role is permitted.
    if (!allowedRoles.includes(req.auth.role as UserRole)) {
      throw new AppError(
        "You do not have permission to access this resource.",
        HTTP_STATUS.FORBIDDEN,
        "INSUFFICIENT_PERMISSIONS",
      );
    }

    next();
  };
};
