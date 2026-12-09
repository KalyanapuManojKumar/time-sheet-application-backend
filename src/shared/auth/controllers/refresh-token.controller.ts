import type { Request, Response, NextFunction } from "express";

import { rotateRefreshToken } from "../services/refresh-token.service.js";

import {
  AUTH_COOKIE_NAMES,
  ACCESS_COOKIE_OPTIONS,
  REFRESH_COOKIE_OPTIONS,
} from "../../../config/auth-cookie.config.js";

import { sendSuccess } from "../../utils/api-response.js";
import { HTTP_STATUS } from "../../constants/http-status.js";
import { AppError } from "../../errors/app-error.js";
import { ERROR_CODES } from "../../constants/error-codes.js";

export const refreshTokenController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const refreshToken = req.cookies?.[AUTH_COOKIE_NAMES.REFRESH_TOKEN];

    if (!refreshToken || typeof refreshToken !== "string") {
      throw new AppError(
        "Refresh token is required.",
        HTTP_STATUS.UNAUTHORIZED,
        ERROR_CODES.REFRESH_TOKEN_MISSING,
      );
    }

    const tokens = await rotateRefreshToken(refreshToken);

    // Replace the existing authentication cookies.
    res.cookie(
      AUTH_COOKIE_NAMES.ACCESS_TOKEN,
      tokens.accessToken,
      ACCESS_COOKIE_OPTIONS,
    );

    res.cookie(
      AUTH_COOKIE_NAMES.REFRESH_TOKEN,
      tokens.refreshToken,
      REFRESH_COOKIE_OPTIONS,
    );

    return sendSuccess(res, HTTP_STATUS.OK, "Session refreshed successfully.", {
      authenticated: true,
    });
  } catch (error) {
    next(error);
  }
};
