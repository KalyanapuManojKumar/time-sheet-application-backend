import OrganizationInvitationModel from "../models/organization-invitation.model.js";
import OrganizationAdminModel from "../models/organization-admin.model.js";
import OrganizationModel from "../models/organization.model.js";

import { hashInvitationToken } from "../utils/invitation-token.utils.js";

import { AppError } from "../../../shared/errors/app-error.js";
import { HTTP_STATUS } from "../../../shared/constants/http-status.js";
import { ERROR_CODES } from "../../../shared/constants/error-codes.js";
import {
  ORGANIZATION_ADMIN_STATUS,
  ORGANIZATION_INVITATION_STATUS,
  ORGANIZATION_STATUS,
} from "../constants/organization.constants.js";

import argon2 from "argon2";

interface ValidateOrganizationInvitationInput {
  token: string;
}

export const validateOrganizationInvitation = async ({
  token,
}: ValidateOrganizationInvitationInput) => {
  // 1. Hash the received invitation token.
  const tokenHash = hashInvitationToken(token);

  // 2. Find the invitation using its hashed token.
  const invitation = await OrganizationInvitationModel.findOne({
    tokenHash,
  });

  if (!invitation) {
    throw new AppError(
      "Invalid or expired invitation.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_INVITATION,
    );
  }

  // 3. Verify invitation status.
  if (invitation.status !== ORGANIZATION_INVITATION_STATUS.PENDING) {
    throw new AppError(
      "This invitation is no longer valid.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVITATION_NOT_PENDING,
    );
  }

  // 4. Check invitation expiry.
  if (invitation.expiresAt.getTime() <= Date.now()) {
    await OrganizationInvitationModel.updateOne(
      {
        _id: invitation._id,
        status: ORGANIZATION_INVITATION_STATUS.PENDING,
      },
      {
        $set: {
          status: ORGANIZATION_INVITATION_STATUS.EXPIRED,
        },
      },
    );

    throw new AppError(
      "This invitation has expired. Please request a new invitation.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVITATION_EXPIRED,
    );
  }

  // 5. Find the invited Organization Admin.
  const admin = await OrganizationAdminModel.findOne({
    _id: invitation.organizationAdminId,
    status: ORGANIZATION_ADMIN_STATUS.INVITED,
  }).select("_id name email organizationId status");

  if (!admin) {
    throw new AppError(
      "The invited administrator account is no longer available.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVITED_ADMIN_NOT_AVAILABLE,
    );
  }

  // 6. Verify the organization exists.
  const organization = await OrganizationModel.findById(
    invitation.organizationId,
  ).select("_id name status");

  if (!organization || organization.status !== ORGANIZATION_STATUS.ACTIVE) {
    throw new AppError(
      "The organization is unavailable.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.ORGANIZATION_NOT_AVAILABLE,
    );
  }

  // 7. Return safe invitation details.
  return {
    invitationId: invitation._id.toString(),
    adminId: admin._id.toString(),
    adminName: admin.name,
    email: admin.email,
    organizationName: organization.name,
    expiresAt: invitation.expiresAt,
  };
};

interface AcceptOrganizationInvitationInput {
  token: string;
  password: string;
}

export const acceptOrganizationInvitation = async ({
  token,
  password,
}: AcceptOrganizationInvitationInput) => {
  // 1. Hash the received invitation token.
  const tokenHash = hashInvitationToken(token);

  // 2. Find the invitation.
  const invitation = await OrganizationInvitationModel.findOne({
    tokenHash,
  });

  if (
    !invitation ||
    invitation.status !== ORGANIZATION_INVITATION_STATUS.PENDING
  ) {
    throw new AppError(
      "Invalid or already used invitation.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVALID_INVITATION,
    );
  }

  // 3. Check invitation expiry.
  const now = new Date();

  if (invitation.expiresAt.getTime() <= now.getTime()) {
    await OrganizationInvitationModel.updateOne(
      {
        _id: invitation._id,
        status: ORGANIZATION_INVITATION_STATUS.PENDING,
      },
      {
        $set: { status: ORGANIZATION_INVITATION_STATUS.EXPIRED },
      },
    );

    throw new AppError(
      "Invitation has expired. Please request a new invitation.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVITATION_EXPIRED,
    );
  }

  // 4. Verify the organization is active.
  const organization = await OrganizationModel.findOne({
    _id: invitation.organizationId,
    status: ORGANIZATION_STATUS.ACTIVE,
  }).select("_id");

  if (!organization) {
    throw new AppError(
      "Organization is unavailable.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.ORGANIZATION_NOT_AVAILABLE,
    );
  }

  // 5. Hash the new password using Argon2.
  const passwordHash = await argon2.hash(password);

  // 6. Activate the invited admin account.
  const adminUpdate = await OrganizationAdminModel.updateOne(
    {
      _id: invitation.organizationAdminId,
      organizationId: invitation.organizationId,
      status: ORGANIZATION_ADMIN_STATUS.INVITED,
    },
    {
      $set: {
        passwordHash,
        status: ORGANIZATION_ADMIN_STATUS.ACTIVE,
        emailVerified: true,
        invitationAcceptedAt: now,
      },
    },
  );

  if (adminUpdate.modifiedCount !== 1) {
    throw new AppError(
      "Organization Admin account is unavailable or already activated.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.ADMIN_ALREADY_ACTIVATED,
    );
  }

  // 7. Mark the invitation as accepted.
  const invitationUpdate = await OrganizationInvitationModel.updateOne(
    {
      _id: invitation._id,
      status: ORGANIZATION_INVITATION_STATUS.PENDING,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        status: ORGANIZATION_INVITATION_STATUS.ACCEPTED,
        acceptedAt: now,
      },
    },
  );

  // 8. Roll back admin activation if invitation update fails.
  if (invitationUpdate.modifiedCount !== 1) {
    await OrganizationAdminModel.updateOne(
      {
        _id: invitation.organizationAdminId,
        status: ORGANIZATION_ADMIN_STATUS.ACTIVE,
        invitationAcceptedAt: now,
      },
      {
        $set: {
          passwordHash: null,
          status: ORGANIZATION_ADMIN_STATUS.INVITED,
          emailVerified: false,
          invitationAcceptedAt: null,
        },
      },
    );

    throw new AppError(
      "Invitation could not be accepted. Please try again.",
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODES.INVITATION_ACCEPTANCE_FAILED,
    );
  }

  // 9. Return safe account information.
  return {
    adminId: invitation.organizationAdminId.toString(),
    organizationId: invitation.organizationId.toString(),
    email: invitation.email,
    status: ORGANIZATION_ADMIN_STATUS.ACTIVE,
    emailVerified: true,
  };
};
