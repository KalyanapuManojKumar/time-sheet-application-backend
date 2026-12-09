import type { Request, Response, NextFunction } from "express";

import { revokeSpecificSession } from "../services/revoke-session.service.js";

import { sendSuccess } from "../../utils/api-response.js";
import { HTTP_STATUS } from "../../constants/http-status.js";
import { AppError } from "../../errors/app-error.js";
import { ERROR_CODES } from "../../constants/error-codes.js";

export const revokeSessionController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authenticatedUser = req.auth;

    if (!authenticatedUser) {
      throw new AppError(
        "Authentication required.",
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.UNAUTHENTICATED,
      );
    }

    const sessionId = req.params.sessionId;

    if (typeof sessionId !== "string" || !sessionId.trim()) {
      throw new AppError(
        "A valid session ID is required.",
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.SESSION_ID_REQUIRED,
      );
    }

    const revoked = await revokeSpecificSession(
      authenticatedUser.userId,
      authenticatedUser.role,
      sessionId,
    );

    if (!revoked) {
      throw new AppError(
        "Session not found or already revoked.",
        HTTP_STATUS.NOT_FOUND,
        "SESSION_NOT_FOUND",
      );
    }

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      "Device session revoked successfully.",
    );
  } catch (error) {
    next(error);
  }
};
