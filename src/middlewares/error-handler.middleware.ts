import type { ErrorRequestHandler } from "express";

import { AppError } from "../shared/errors/app-error.js";
import { sendError } from "../shared/utils/api-response.js";

// ============================================================
// GLOBAL ERROR HANDLER
// ============================================================

const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  // If response has already started, delegate to Express
  if (res.headersSent) {
    return next(error);
  }

  // Handle known application errors
  if (error instanceof AppError) {
    return sendError(res, error.statusCode, error.message, error.code);
  }

  // Log unexpected errors for debugging
  console.error("UNHANDLED ERROR:", error);

  // Never expose internal error details to API clients
  return sendError(res, 500, "Internal server error", "INTERNAL_SERVER_ERROR");
};

export default errorHandler;
