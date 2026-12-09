import type { RequestHandler } from "express";

import { AppError } from "../../errors/app-error.js";
import { HTTP_STATUS } from "../../constants/http-status.js";
import { ERROR_CODES } from "../../constants/error-codes.js";
import {
  isUserRole,
  type UserRole,
} from "../../constants/auth.constants.js";

export const authorizeRoles = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    // Authentication must happen before authorization.
    if (!req.auth) {
      throw new AppError(
        "Authentication required.",
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.AUTHENTICATION_REQUIRED,
      );
    }

    // Check whether the authenticated user's role is permitted.
    if (
      !isUserRole(req.auth.role) ||
      !allowedRoles.includes(req.auth.role)
    ) {
      throw new AppError(
        "You do not have permission to access this resource.",
        HTTP_STATUS.FORBIDDEN,
        ERROR_CODES.INSUFFICIENT_PERMISSIONS,
      );
    }

    next();
  };
};
