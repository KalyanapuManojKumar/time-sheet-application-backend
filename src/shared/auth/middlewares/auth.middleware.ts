import type { RequestHandler } from "express";

import { verifyAccessToken } from "../services/token.service.js";
import AuthSessionModel from "../models/auth-session.model.js";

import { AppError } from "../../errors/app-error.js";
import { HTTP_STATUS } from "../../constants/http-status.js";

import { AUTH_COOKIE_NAMES } from "../../../config/auth-cookie.config.js";

export const authenticate: RequestHandler = async (req, _res, next) => {
  const accessToken = req.cookies?.[AUTH_COOKIE_NAMES.ACCESS_TOKEN];

  if (typeof accessToken !== "string" || !accessToken) {
    throw new AppError(
      "Authentication required.",
      HTTP_STATUS.UNAUTHORIZED,
      "AUTHENTICATION_REQUIRED",
    );
  }

  let payload;

  try {
    payload = await verifyAccessToken(accessToken);
  } catch {
    throw new AppError(
      "Invalid or expired access token.",
      HTTP_STATUS.UNAUTHORIZED,
      "INVALID_ACCESS_TOKEN",
    );
  }

  const userId = payload.sub;
  const sessionId = payload.sessionId;
  const role = payload.role;

  if (
    typeof userId !== "string" ||
    typeof sessionId !== "string" ||
    typeof role !== "string"
  ) {
    throw new AppError(
      "Invalid authentication token.",
      HTTP_STATUS.UNAUTHORIZED,
      "INVALID_ACCESS_TOKEN",
    );
  }

  const session = await AuthSessionModel.findById(sessionId);

  if (
    !session ||
    session.userId.toString() !== userId ||
    session.userRole !== role ||
    session.revokedAt !== null ||
    session.expiresAt.getTime() <= Date.now()
  ) {
    throw new AppError(
      "Session is expired or revoked. Please log in again.",
      HTTP_STATUS.UNAUTHORIZED,
      "SESSION_INVALID",
    );
  }

  req.auth = {
    userId,
    sessionId,
    role,
  };

  next();
};
