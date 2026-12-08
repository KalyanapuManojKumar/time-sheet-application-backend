import type { RequestHandler } from "express";

import {
  validateOrganizationInvitationSchema,
  acceptOrganizationInvitationSchema,
} from "../validators/organization-invitation.validator.js";

import {
  validateOrganizationInvitation,
  acceptOrganizationInvitation,
} from "../services/organization-invitation.service.js";

import { AppError } from "../../../shared/errors/app-error.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";

import { HTTP_STATUS } from "../../../shared/constants/http-status.js";
import { ERROR_CODES } from "../../../shared/constants/error-codes.js";

// ============================================================
// VALIDATE ORGANIZATION INVITATION
// ============================================================

export const validateOrganizationInvitationController: RequestHandler = async (
  req,
  res,
) => {
  const validation = validateOrganizationInvitationSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      "Invalid invitation validation request.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  const result = await validateOrganizationInvitation(validation.data);

  return sendSuccess(res, HTTP_STATUS.OK, "Invitation is valid.", result);
};

// ============================================================
// ACCEPT ORGANIZATION INVITATION
// ============================================================

export const acceptOrganizationInvitationController: RequestHandler = async (
  req,
  res,
) => {
  const validation = acceptOrganizationInvitationSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      "Invalid invitation acceptance request.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  const result = await acceptOrganizationInvitation({
    token: validation.data.token,
    password: validation.data.password,
  });

  return sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Organization Admin account activated successfully. You can now log in.",
    result,
  );
};
