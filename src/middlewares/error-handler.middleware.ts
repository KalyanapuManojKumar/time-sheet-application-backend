import type { ErrorRequestHandler } from "express";

import { AppError } from "../shared/errors/app-error.js";
import { sendError } from "../shared/utils/api-response.js";
import { errorLogger } from "../shared/logger/loggers.js";

// ============================================================
// GLOBAL ERROR HANDLER
// ============================================================

const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  // If response has already started, delegate to Express
  if (res.headersSent) {
    return next(error);
  }

  // Common request metadata
  const requestDetails = {
    method: req.method,
    url: req.originalUrl,
    requestId: req.id,
  };

  // Handle known application errors
  if (error instanceof AppError) {
    errorLogger.warn(
      {
        ...requestDetails,
        error: {
          name: error.name,
          message: error.message,
          statusCode: error.statusCode,
          code: error.code,
        },
      },
      "Application error",
    );

    return sendError(res, error.statusCode, error.message, error.code);
  }

  // Handle unexpected errors
  errorLogger.error(
    {
      ...requestDetails,
      error: {
        name: error instanceof Error ? error.name : "UnknownError",
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      },
    },
    "Unhandled application error",
  );

  // Never expose internal error details to API clients
  return sendError(res, 500, "Internal server error", "INTERNAL_SERVER_ERROR");
};

export default errorHandler;
