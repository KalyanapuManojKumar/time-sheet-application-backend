import type { RequestHandler } from "express";
import type { ZodType } from "zod";

import { AppError } from "../shared/errors/app-error.js";
import { HTTP_STATUS } from "../shared/constants/http-status.js";
import { ERROR_CODES } from "../shared/constants/error-codes.js";

// ============================================================
// REQUEST VALIDATION MIDDLEWARE
// ============================================================

export const validateRequest = (schema: ZodType): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(
        new AppError(
          "Request validation failed",
          HTTP_STATUS.BAD_REQUEST,
          ERROR_CODES.VALIDATION_ERROR,
          result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        ),
      );
    }

    req.body = result.data;

    next();
  };
};
