import type { RequestHandler } from "express";

import { superAdminLoginSchema } from "../validators/super-admin-auth.validator.js";
import { verifySuperAdminCredentials } from "../services/super-admin-auth.service.js";

import { AppError } from "../../../shared/errors/app-error.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";

import { HTTP_STATUS } from "../../../shared/constants/http-status.js";
import { ERROR_CODES } from "../../../shared/constants/error-codes.js";
import { RESPONSE_MESSAGES } from "../../../shared/constants/response-messages.js";
import { USER_ROLES } from "../../../shared/constants/auth.constants.js";

import { generateAndStoreOtp } from "../../../shared/auth/services/otp.service.js";
import { queueOtpEmail } from "../../notification/services/otp-notification.service.js";
import { OTP_CONFIG } from "../../../shared/constants/otp-config.js";

import { superAdminOtpSchema } from "../validators/super-admin-otp.validator.js";
import { verifySuperAdminOtp } from "../services/super-admin-otp.service.js";

import { createAuthSession } from "../../../shared/auth/services/session.service.js";

import {
  AUTH_COOKIE_NAMES,
  ACCESS_COOKIE_OPTIONS,
  REFRESH_COOKIE_OPTIONS,
} from "../../../config/auth-cookie.config.js";

// ============================================================
// SUPER ADMIN AUTHENTICATION CONTROLLER
// ============================================================

export const superAdminLoginController: RequestHandler = async (req, res) => {
  // 1. Validate incoming login request
  const validation = superAdminLoginSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      RESPONSE_MESSAGES.SUPER_ADMIN.LOGIN.INVALID_REQUEST,
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_LOGIN_REQUEST,
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  // 2. Verify email and password
  const admin = await verifySuperAdminCredentials(validation.data);

  // 3. Reject invalid credentials
  if (!admin) {
    throw new AppError(
      RESPONSE_MESSAGES.SUPER_ADMIN.LOGIN.INVALID_CREDENTIALS,
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  // ============================================================
  // GENERATE AND STORE OTP
  // ============================================================

  const otpResult = await generateAndStoreOtp(admin.adminId);

  // Handle OTP resend cooldown.
  if (otpResult.status === "COOLDOWN") {
    throw new AppError(
      "Please wait before requesting another OTP.",
      HTTP_STATUS.TOO_MANY_REQUESTS,
      ERROR_CODES.OTP_RESEND_COOLDOWN,
    );
  }

  // ============================================================
  // PUBLISH OTP EMAIL TO RABBITMQ
  // ============================================================

  queueOtpEmail(admin.email, otpResult.otp, otpResult.expiresIn);

  // 4. Credentials are valid, but OTP verification is still required
  return sendSuccess(
    res,
    HTTP_STATUS.ACCEPTED,
    RESPONSE_MESSAGES.SUPER_ADMIN.LOGIN.CREDENTIALS_VERIFIED,
    {
      adminId: admin.adminId,
      email: admin.email,
      verificationRequired: true,
      expiresIn: otpResult.expiresIn,
      resendCooldown: OTP_CONFIG.RESEND_COOLDOWN_SECONDS,
    },
  );
};

// ============================================================
// SUPER ADMIN OTP VERIFICATION CONTROLLER
// ============================================================

export const superAdminOtpVerificationController: RequestHandler = async (
  req,
  res,
) => {
  // 1. Validate request body.
  const validation = superAdminOtpSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      "Invalid OTP verification request",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  // 2. Extract validated input.
  const { adminId, otp } = validation.data;

  // 3. Verify OTP.
  const result = await verifySuperAdminOtp(adminId, otp);

  // 4. Handle verification results.
  switch (result) {
    case "INVALID_OTP":
      throw new AppError(
        "Invalid OTP",
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.INVALID_OTP,
      );

    case "OTP_EXPIRED":
      throw new AppError(
        "OTP has expired. Please request a new OTP.",
        HTTP_STATUS.BAD_REQUEST,
        ERROR_CODES.OTP_EXPIRED,
      );

    case "OTP_LIMIT_EXCEEDED":
      throw new AppError(
        "Maximum OTP verification attempts exceeded.",
        HTTP_STATUS.TOO_MANY_REQUESTS,
        ERROR_CODES.OTP_LIMIT_EXCEEDED,
      );

    case "VERIFIED": {
      const session = await createAuthSession({
        userId: adminId,
        role: USER_ROLES.SUPER_ADMIN,
        userAgent: req.get("user-agent") ?? undefined,
        ipAddress: req.ip,
      });

      // Set access token in HTTP-only cookie.
      res.cookie(
        AUTH_COOKIE_NAMES.ACCESS_TOKEN,
        session.accessToken,
        ACCESS_COOKIE_OPTIONS,
      );

      // Set refresh token in HTTP-only cookie.
      res.cookie(
        AUTH_COOKIE_NAMES.REFRESH_TOKEN,
        session.refreshToken,
        REFRESH_COOKIE_OPTIONS,
      );

      return sendSuccess(res, HTTP_STATUS.OK, "Login successful.", {
        authenticated: true,
        user: {
          userId: adminId,
          role: USER_ROLES.SUPER_ADMIN,
        },
        session: {
          sessionId: session.sessionId,
          expiresAt: session.expiresAt,
        },
      });
    }
  }
};
