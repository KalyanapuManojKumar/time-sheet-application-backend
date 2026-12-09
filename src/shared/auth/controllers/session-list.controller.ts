import type { Request, Response, NextFunction } from "express";

import { getActiveUserSessions } from "../services/session-list.service.js";

import { sendSuccess } from "../../utils/api-response.js";
import { HTTP_STATUS } from "../../constants/http-status.js";
import { AppError } from "../../errors/app-error.js";
import { ERROR_CODES } from "../../constants/error-codes.js";

export const sessionListController = async (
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

    const sessions = await getActiveUserSessions(
      authenticatedUser.userId,
      authenticatedUser.role,
      authenticatedUser.sessionId,
    );

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      "Active sessions retrieved successfully.",
      {
        totalSessions: sessions.length,
        sessions,
      },
    );
  } catch (error) {
    next(error);
  }
};
