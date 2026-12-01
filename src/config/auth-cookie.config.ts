import type { CookieOptions } from "express";
import { env } from "./env.js";
import { TOKEN_CONFIG } from "../shared/auth/services/token.service.js";

export const AUTH_COOKIE_NAMES = {
  ACCESS_TOKEN: "accessToken",
  REFRESH_TOKEN: "refreshToken",
} as const;

const commonCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export const ACCESS_COOKIE_OPTIONS: CookieOptions = {
  ...commonCookieOptions,
  maxAge: 15 * 60 * 1000,
};

export const REFRESH_COOKIE_OPTIONS: CookieOptions = {
  ...commonCookieOptions,
  maxAge: TOKEN_CONFIG.REFRESH_TOKEN_EXPIRY_SECONDS * 1000,
};
