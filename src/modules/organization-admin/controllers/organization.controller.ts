import type { RequestHandler } from "express";

import { createOrganizationSchema } from "../validators/organization.validator.js";
import { addOrganizationAdminSchema } from "../validators/organization.validator.js";
import {
  createOrganization,
  addOrganizationAdmin,
} from "../services/organization.service.js";

import { AppError } from "../../../shared/errors/app-error.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";

import { HTTP_STATUS } from "../../../shared/constants/http-status.js";
import { ERROR_CODES } from "../../../shared/constants/error-codes.js";
import { ORGANIZATION_CONFIG } from "../constants/organization.constants.js";

import { queueOrganizationInvitationEmail } from "../../notification/services/organization-invitation.service.js";

export const createOrganizationController: RequestHandler = async (
  req,
  res,
) => {
  // 1. Validate request body.
  const validation = createOrganizationSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      "Invalid organization creation request.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  // 2. Get authenticated Super Admin ID.
  const superAdminId = req.auth?.userId;

  if (!superAdminId) {
    throw new AppError(
      "Authentication required.",
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.AUTHENTICATION_REQUIRED,
    );
  }

  // 3. Create organization and admin invitations.
  const result = await createOrganization(validation.data, superAdminId);

  // 4. Queue invitation emails for created admins.
  const invitationEmailStatuses = new Map<string, boolean>();

  for (const admin of result.admins) {
    try {
      queueOrganizationInvitationEmail({
        organizationName: result.organization.name,
        adminName: admin.name,
        adminEmail: admin.email,
        invitationToken: admin.invitationToken,
        expiresInHours: ORGANIZATION_CONFIG.INVITATION_EXPIRY_HOURS,
      });

      invitationEmailStatuses.set(admin.adminId, true);
    } catch (error) {
      invitationEmailStatuses.set(admin.adminId, false);

      console.error("Failed to queue organization invitation email:", {
        adminId: admin.adminId,
        message:
          error instanceof Error ? error.message : "Unknown email queue error",
      });
    }
  }

  // 5. Exclude invitation tokens from API response.
  const safeAdmins = result.admins.map((admin) => ({
    adminId: admin.adminId,
    name: admin.name,
    email: admin.email,
    invitationExpiresAt: admin.expiresAt,
    invitationEmailQueued: invitationEmailStatuses.get(admin.adminId) ?? false,
  }));

  // 6. Return successful response.
  return sendSuccess(
    res,
    HTTP_STATUS.CREATED,
    "Organization created successfully.",
    {
      organization: result.organization,
      admins: safeAdmins,
    },
  );
};

export const addOrganizationAdminController: RequestHandler = async (
  req,
  res,
) => {
  // 1. Validate organization ID.
  const organizationId = req.params.organizationId;

  if (
    typeof organizationId !== "string" ||
    !/^[a-fA-F0-9]{24}$/.test(organizationId)
  ) {
    throw new AppError(
      "Invalid organization ID.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
    );
  }

  // 2. Validate request body.
  const validation = addOrganizationAdminSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      "Invalid Organization Admin details.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.VALIDATION_ERROR,
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }

  // 3. Get authenticated Super Admin ID.
  const superAdminId = req.auth?.userId;

  if (!superAdminId) {
    throw new AppError(
      "Authentication required.",
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.AUTHENTICATION_REQUIRED,
    );
  }

  // 4. Create additional Organization Admin and invitation.
  const result = await addOrganizationAdmin(
    organizationId,
    validation.data,
    superAdminId,
  );

  // 5. Queue invitation email.
  let invitationEmailQueued = false;

  try {
    queueOrganizationInvitationEmail({
      organizationName: result.organization.name,
      adminName: result.admin.name,
      adminEmail: result.admin.email,
      invitationToken: result.admin.invitationToken,
      expiresInHours: ORGANIZATION_CONFIG.INVITATION_EXPIRY_HOURS,
    });

    invitationEmailQueued = true;
  } catch (error) {
    console.error("Failed to queue Organization Admin invitation email:", {
      adminId: result.admin.adminId,
      message:
        error instanceof Error ? error.message : "Unknown email queue error",
    });
  }

  // 6. Exclude invitation token from API response.
  return sendSuccess(
    res,
    HTTP_STATUS.CREATED,
    "Organization Admin created successfully.",
    {
      organization: result.organization,
      admin: {
        adminId: result.admin.adminId,
        name: result.admin.name,
        email: result.admin.email,
        invitationExpiresAt: result.admin.expiresAt,
        invitationEmailQueued,
      },
    },
  );
};
