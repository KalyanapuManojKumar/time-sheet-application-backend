import { SignJWT, jwtVerify, type JWTPayload } from "jose";

import { env } from "../../../config/env.js";
import { TOKEN_CONFIG } from "../../constants/token-config.js";
import {
  isUserRole,
  type UserRole,
} from "../../constants/auth.constants.js";

export { TOKEN_CONFIG } from "../../constants/token-config.js";

// Separate signing keys for each token type.
const accessSecret = new TextEncoder().encode(env.JWT_ACCESS_SECRET);

const refreshSecret = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

export interface TokenPayload {
  userId: string;
  sessionId: string;
  role: UserRole;
}

// Generate access token
export const generateAccessToken = async (
  payload: TokenPayload,
): Promise<string> => {
  return new SignJWT({
    sessionId: payload.sessionId,
    role: payload.role,
  })
    .setProtectedHeader({
      alg: TOKEN_CONFIG.JWT_ALGORITHM,
      typ: TOKEN_CONFIG.JWT_TYPE,
    })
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
    tokenType: TOKEN_CONFIG.REFRESH_TOKEN_TYPE,
  })
    .setProtectedHeader({
      alg: TOKEN_CONFIG.JWT_ALGORITHM,
      typ: TOKEN_CONFIG.JWT_TYPE,
    })
    .setSubject(payload.userId)
    .setIssuedAt()
    .setExpirationTime(TOKEN_CONFIG.REFRESH_TOKEN_EXPIRY)
    .sign(refreshSecret);
};

// Verify access token
export const verifyAccessToken = async (token: string): Promise<JWTPayload> => {
  const { payload } = await jwtVerify(token, accessSecret, {
    algorithms: [TOKEN_CONFIG.JWT_ALGORITHM],
  });

  if (
    typeof payload.sub !== "string" ||
    typeof payload.sessionId !== "string" ||
    !isUserRole(payload.role)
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
    algorithms: [TOKEN_CONFIG.JWT_ALGORITHM],
  });

  if (
    typeof payload.sub !== "string" ||
    typeof payload.sessionId !== "string" ||
    !isUserRole(payload.role) ||
    payload.tokenType !== TOKEN_CONFIG.REFRESH_TOKEN_TYPE
  ) {
    throw new Error("Invalid refresh token payload");
  }

  return payload;
};
