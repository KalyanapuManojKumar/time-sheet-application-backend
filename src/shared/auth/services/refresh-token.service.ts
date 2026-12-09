import mongoose from "mongoose";

import {
  verifyRefreshToken,
  generateAccessToken,
  generateRefreshToken,
} from "./token.service.js";

import { hashToken } from "../utils/token.utils.js";
import AuthSessionModel from "../models/auth-session.model.js";

import { AppError } from "../../errors/app-error.js";
import { HTTP_STATUS } from "../../constants/http-status.js";
import { ERROR_CODES } from "../../constants/error-codes.js";
import { isUserRole } from "../../constants/auth.constants.js";

export const rotateRefreshToken = async (refreshToken: string) => {
  // Verify refresh token signature and expiration.
  let payload;

  try {
    payload = await verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(
      "Invalid or expired refresh token.",
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_REFRESH_TOKEN,
    );
  }

  const userId = payload.sub;
  const sessionId = payload.sessionId;
  const role = payload.role;

  if (
    typeof userId !== "string" ||
    typeof sessionId !== "string" ||
    !isUserRole(role) ||
    !mongoose.isValidObjectId(userId) ||
    !mongoose.isValidObjectId(sessionId)
  ) {
    throw new AppError(
      "Invalid refresh token payload.",
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_REFRESH_TOKEN,
    );
  }

  // Generate replacement tokens for the existing session.
  const tokenPayload = {
    userId,
    sessionId,
    role,
  };

  const [newAccessToken, newRefreshToken] = await Promise.all([
    generateAccessToken(tokenPayload),
    generateRefreshToken(tokenPayload),
  ]);

  const now = new Date();

  // Atomically replace the stored refresh-token hash.
  const result = await AuthSessionModel.collection.updateOne(
    {
      _id: new mongoose.Types.ObjectId(sessionId),
      userId: new mongoose.Types.ObjectId(userId),
      userRole: role,
      refreshTokenHash: hashToken(refreshToken),
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        refreshTokenHash: hashToken(newRefreshToken),
        lastUsedAt: now,
      },
    },
  );

  if (result.modifiedCount !== 1) {
    throw new AppError(
      "Session is invalid or refresh token has already been used.",
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.REFRESH_TOKEN_REUSE_OR_INVALID_SESSION,
    );
  }

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};
