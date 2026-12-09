import mongoose from "mongoose";

import AuthSessionModel from "../models/auth-session.model.js";

import {
  generateAccessToken,
  generateRefreshToken,
} from "./token.service.js";
import { TOKEN_CONFIG } from "../../constants/token-config.js";
import { type UserRole } from "../../constants/auth.constants.js";

import { hashToken } from "../utils/token.utils.js";

interface CreateSessionInput {
  userId: string;
  role: UserRole;
  userAgent?: string;
  ipAddress?: string;
}

export const createAuthSession = async (input: CreateSessionInput) => {
  // Generate a unique MongoDB session ID.
  const sessionId = new mongoose.Types.ObjectId().toString();

  const expiresAt = new Date(
    Date.now() + TOKEN_CONFIG.REFRESH_TOKEN_EXPIRY_SECONDS * 1000,
  );

  // Prepare the JWT payload.
  const tokenPayload = {
    userId: input.userId,
    sessionId,
    role: input.role,
  };

  // Generate access and refresh tokens.
  const [accessToken, refreshToken] = await Promise.all([
    generateAccessToken(tokenPayload),
    generateRefreshToken(tokenPayload),
  ]);

  // Hash the refresh token before storing it.
  const refreshTokenHash = hashToken(refreshToken);

  // Create the MongoDB authentication session.
  await AuthSessionModel.create({
    _id: sessionId,
    userId: input.userId,
    userRole: input.role,
    refreshTokenHash,
    userAgent: input.userAgent ?? null,
    ipAddress: input.ipAddress ?? null,
    expiresAt,
    lastUsedAt: new Date(),
  });

  return {
    sessionId,
    accessToken,
    refreshToken,
    expiresAt,
  };
};
