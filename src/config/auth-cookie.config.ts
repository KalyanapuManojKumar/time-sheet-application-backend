import type { CookieOptions } from "express";
import { env } from "./env.js";
import { TOKEN_CONFIG } from "../shared/constants/token-config.js";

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
  maxAge: TOKEN_CONFIG.ACCESS_TOKEN_EXPIRY_SECONDS * 1000,
};

export const REFRESH_COOKIE_OPTIONS: CookieOptions = {
  ...commonCookieOptions,
  maxAge: TOKEN_CONFIG.REFRESH_TOKEN_EXPIRY_SECONDS * 1000,
};
