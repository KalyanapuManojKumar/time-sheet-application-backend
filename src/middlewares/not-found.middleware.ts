import type { RequestHandler } from "express";

import { AppError } from "../shared/errors/app-error.js";
import { HTTP_STATUS } from "../shared/constants/http-status.js";
import { ERROR_CODES } from "../shared/constants/error-codes.js";

// ============================================================
// NOT FOUND MIDDLEWARE
// ============================================================

const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(
    new AppError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.ROUTE_NOT_FOUND,
    ),
  );
};

export default notFoundHandler;
