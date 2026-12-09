import type { Request, Response, NextFunction } from "express";

import { revokeAllUserSessions } from "../services/logout-all.service.js";

import {
  AUTH_COOKIE_NAMES,
  ACCESS_COOKIE_OPTIONS,
  REFRESH_COOKIE_OPTIONS,
} from "../../../config/auth-cookie.config.js";

import { sendSuccess } from "../../utils/api-response.js";
import { HTTP_STATUS } from "../../constants/http-status.js";
import { AppError } from "../../errors/app-error.js";
import { ERROR_CODES } from "../../constants/error-codes.js";

export const logoutAllController = async (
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

    const revokedSessions = await revokeAllUserSessions(
      authenticatedUser.userId,
      authenticatedUser.role,
    );

    // Clear authentication cookies on the current device.
    res.clearCookie(AUTH_COOKIE_NAMES.ACCESS_TOKEN, ACCESS_COOKIE_OPTIONS);

    res.clearCookie(AUTH_COOKIE_NAMES.REFRESH_TOKEN, REFRESH_COOKIE_OPTIONS);

    return sendSuccess(
      res,
      HTTP_STATUS.OK,
      "Logged out from all devices successfully.",
      {
        revokedSessions,
      },
    );
  } catch (error) {
    next(error);
  }
};
