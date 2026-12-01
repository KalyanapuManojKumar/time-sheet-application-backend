import { SignJWT, jwtVerify, type JWTPayload } from "jose";

import { env } from "../../../config/env.js";

// Token expiration configuration
export const TOKEN_CONFIG = {
  ACCESS_TOKEN_EXPIRY: "15m",
  REFRESH_TOKEN_EXPIRY: "7d",
  REFRESH_TOKEN_EXPIRY_SECONDS: 7 * 24 * 60 * 60,
} as const;

// Separate signing keys for each token type.
const accessSecret = new TextEncoder().encode(env.JWT_ACCESS_SECRET);

const refreshSecret = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export interface TokenPayload {
  userId: string;
  sessionId: string;
  role: string;
}

// Generate access token
export const generateAccessToken = async (
  payload: TokenPayload,
): Promise<string> => {
  return new SignJWT({
    sessionId: payload.sessionId,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(TOKEN_CONFIG.ACCESS_TOKEN_EXPIRY)
    .sign(accessSecret);
};

// Generate refresh token
export const generateRefreshToken = async (
  payload: TokenPayload,
): Promise<string> => {
  return new SignJWT({
    sessionId: payload.sessionId,
    role: payload.role,
    tokenType: "refresh",
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(TOKEN_CONFIG.REFRESH_TOKEN_EXPIRY)
    .sign(refreshSecret);
};

// Verify access token
export const verifyAccessToken = async (token: string): Promise<JWTPayload> => {
  const { payload } = await jwtVerify(token, accessSecret, {
    algorithms: ["HS256"],
  });

  if (
    typeof payload.sub !== "string" ||
    typeof payload.sessionId !== "string" ||
    typeof payload.role !== "string"
  ) {
    throw new Error("Invalid access token payload");
  }

  return payload;
};

// Verify refresh token
export const verifyRefreshToken = async (
  token: string,
): Promise<JWTPayload> => {
  const { payload } = await jwtVerify(token, refreshSecret, {
    algorithms: ["HS256"],
  });

  if (
    typeof payload.sub !== "string" ||
    typeof payload.sessionId !== "string" ||
    typeof payload.role !== "string" ||
    payload.tokenType !== "refresh"
  ) {
    throw new Error("Invalid refresh token payload");
  }

  return payload;
};
