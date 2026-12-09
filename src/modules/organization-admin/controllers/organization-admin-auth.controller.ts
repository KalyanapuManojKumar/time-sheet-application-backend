import type { RequestHandler } from "express";

import { organizationAdminLoginSchema } from "../validators/organization-admin-auth.validator.js";
import { verifyOrganizationAdminCredentials } from "../services/organization-admin-auth.service.js";

import { AppError } from "../../../shared/errors/app-error.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";

import { HTTP_STATUS } from "../../../shared/constants/http-status.js";
import { ERROR_CODES } from "../../../shared/constants/error-codes.js";
import { OTP_CONFIG } from "../../../shared/constants/otp-config.js";
import { USER_ROLES } from "../../../shared/constants/auth.constants.js";

import { generateAndStoreOtp } from "../../../shared/auth/services/otp.service.js";
import { queueOtpEmail } from "../../notification/services/otp-notification.service.js";

import { organizationAdminOtpSchema } from "../validators/organization-admin-otp.validator.js";
import { verifyOrganizationAdminOtp } from "../services/organization-admin-otp.service.js";

import { createAuthSession } from "../../../shared/auth/services/session.service.js";

import {
  AUTH_COOKIE_NAMES,
  ACCESS_COOKIE_OPTIONS,
  REFRESH_COOKIE_OPTIONS,
} from "../../../config/auth-cookie.config.js";

// ============================================================
// ORGANIZATION ADMIN AUTHENTICATION CONTROLLER
// ============================================================

export const organizationAdminLoginController: RequestHandler = async (
  req,
  res,
) => {
  // 1. Validate login request.
  const validation = organizationAdminLoginSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      "Invalid Organization Admin login request.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_LOGIN_REQUEST,
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  // 2. Verify email and password.
  const admin = await verifyOrganizationAdminCredentials(validation.data);

  // 3. Reject invalid credentials.
  if (!admin) {
    throw new AppError(
      "Invalid email or password.",
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.INVALID_CREDENTIALS,
    );
  }

  // 4. Generate and store OTP.
  const otpResult = await generateAndStoreOtp(admin.adminId);

  if (otpResult.status === "COOLDOWN") {
    throw new AppError(
      "Please wait before requesting another OTP.",
      HTTP_STATUS.TOO_MANY_REQUESTS,
      ERROR_CODES.OTP_RESEND_COOLDOWN,
    );
  }

  // 5. Queue OTP email.
  queueOtpEmail(admin.email, otpResult.otp, otpResult.expiresIn);

  // 6. Require OTP verification before authentication.
  return sendSuccess(
    res,
    HTTP_STATUS.ACCEPTED,
    "Credentials verified. OTP verification is required.",
    {
      adminId: admin.adminId,
      email: admin.email,
      organizationId: admin.organizationId,
      verificationRequired: true,
      expiresIn: otpResult.expiresIn,
      resendCooldown: OTP_CONFIG.RESEND_COOLDOWN_SECONDS,
    },
  );
};

// ============================================================
// ORGANIZATION ADMIN OTP VERIFICATION CONTROLLER
// ============================================================

export const organizationAdminOtpVerificationController: RequestHandler =
  async (req, res) => {
    // 1. Validate OTP verification request.
    const validation = organizationAdminOtpSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        "Invalid OTP verification request.",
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
    const result = await verifyOrganizationAdminOtp(adminId, otp);

    // 4. Handle verification results.
    switch (result) {
      case "INVALID_OTP":
        throw new AppError(
          "Invalid OTP.",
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
        // 5. Create authenticated session.
        const session = await createAuthSession({
          userId: adminId,
          role: USER_ROLES.ORG_ADMIN,
          userAgent: req.get("user-agent") ?? undefined,
          ipAddress: req.ip,
        });

        // 6. Set HTTP-only access token cookie.
        res.cookie(
          AUTH_COOKIE_NAMES.ACCESS_TOKEN,
          session.accessToken,
          ACCESS_COOKIE_OPTIONS,
        );

        // 7. Set HTTP-only refresh token cookie.
        res.cookie(
          AUTH_COOKIE_NAMES.REFRESH_TOKEN,
          session.refreshToken,
          REFRESH_COOKIE_OPTIONS,
        );

        return sendSuccess(
          res,
          HTTP_STATUS.OK,
          "Organization Admin login successful.",
          {
            authenticated: true,
            user: {
              userId: adminId,
              role: USER_ROLES.ORG_ADMIN,
            },
            session: {
              sessionId: session.sessionId,
              expiresAt: session.expiresAt,
            },
          },
        );
      }
    }
  };
