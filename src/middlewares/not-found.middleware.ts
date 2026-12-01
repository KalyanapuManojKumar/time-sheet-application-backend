import type { RequestHandler } from "express";

import { AppError } from "../shared/errors/app-error.js";

// ============================================================
// NOT FOUND MIDDLEWARE
// ============================================================

const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(
    new AppError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      404,
      "ROUTE_NOT_FOUND",
    ),
  );
};

export default notFoundHandler;
