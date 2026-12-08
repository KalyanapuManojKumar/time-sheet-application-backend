import mongoose from "mongoose";

import SuperAdminModel from "../../super-admin/models/super-admin.model.js";
import OrganizationModel from "../models/organization.model.js";
import OrganizationAdminModel from "../models/organization-admin.model.js";
import OrganizationInvitationModel from "../models/organization-invitation.model.js";

import type {
  AddOrganizationAdminInput,
  CreateOrganizationInput,
} from "../validators/organization.validator.js";

import {
  generateInvitationToken,
  hashInvitationToken,
} from "../utils/invitation-token.utils.js";

import { AppError } from "../../../shared/errors/app-error.js";

const INVITATION_EXPIRY_HOURS = 48;

export const createOrganization = async (
  input: CreateOrganizationInput,
  superAdminId: string,
) => {
  const organizationEmail = input.organization.email;

  const adminEmails = input.admins.map((admin) => admin.email);

  // Prevent duplicate admin emails within the same request.
  if (new Set(adminEmails).size !== adminEmails.length) {
    throw new AppError(
      "Duplicate Organization Admin emails are not allowed.",
      409,
      "DUPLICATE_ADMIN_EMAIL",
    );
  }

  // Prevent an admin from using the organization contact email.
  if (adminEmails.includes(organizationEmail)) {
    throw new AppError(
      "Organization email cannot also be used as an admin email.",
      409,
      "DUPLICATE_ADMIN_EMAIL",
    );
  }

  // Check whether the organization already exists.
  const existingOrganization = await OrganizationModel.findOne({
    email: organizationEmail,
  }).lean();

  if (existingOrganization) {
    throw new AppError(
      "An organization with this email already exists.",
      409,
      "ORGANIZATION_ALREADY_EXISTS",
    );
  }

  // Check whether any admin email already exists.
  const existingAdmins = await OrganizationAdminModel.find({
    email: { $in: adminEmails },
  })
    .select("email")
    .lean();

  if (existingAdmins.length > 0) {
    throw new AppError(
      "One or more Organization Admin emails already exist.",
      409,
      "ADMIN_ALREADY_EXISTS",
    );
  }

  // Check whether any admin email belongs to a Super Admin.
  // Super Admin and Organization Admin accounts must remain separate.
  const existingSuperAdmins = await SuperAdminModel.findOne({
    email: { $in: adminEmails },
  })
    .select("_id")
    .lean();

  if (existingSuperAdmins) {
    throw new AppError(
      "A Super Admin email cannot be used as an Organization Admin email.",
      409,
      "ADMIN_ALREADY_EXISTS",
    );
  }

  let createdOrganizationId: mongoose.Types.ObjectId | null = null;
  const createdAdminIds: mongoose.Types.ObjectId[] = [];
  const createdInvitationIds: mongoose.Types.ObjectId[] = [];

  try {
    // Create organization.
    const organization = await OrganizationModel.create({
      ...input.organization,
      createdBy: new mongoose.Types.ObjectId(superAdminId),
    });

    createdOrganizationId = organization._id;

    const expiresAt = new Date(
      Date.now() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000,
    );

    const invitationResults = [];

    // Create admin accounts and their invitations.
    for (const adminInput of input.admins) {
      const admin = await OrganizationAdminModel.create({
        ...adminInput,
        organizationId: organization._id,
        role: "ORG_ADMIN",
        status: "INVITED",
        emailVerified: false,
      });

      createdAdminIds.push(admin._id);

      const invitationToken = generateInvitationToken();

      const invitation = await OrganizationInvitationModel.create({
        organizationId: organization._id,
        organizationAdminId: admin._id,
        email: admin.email,
        tokenHash: hashInvitationToken(invitationToken),
        expiresAt,
        createdBy: new mongoose.Types.ObjectId(superAdminId),
      });

      createdInvitationIds.push(invitation._id);

      invitationResults.push({
        adminId: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        invitationToken,
        expiresAt,
      });
    }

    return {
      organization: {
        organizationId: organization._id.toString(),
        name: organization.name,
        email: organization.email,
        status: organization.status,
      },
      admins: invitationResults,
    };
  } catch (error) {
    // Roll back documents created during this operation.
    await OrganizationInvitationModel.deleteMany({
      _id: { $in: createdInvitationIds },
    });

    await OrganizationAdminModel.deleteMany({
      _id: { $in: createdAdminIds },
    });

    if (createdOrganizationId) {
      await OrganizationModel.deleteOne({
        _id: createdOrganizationId,
      });
    }

    throw error;
  }
};

export const addOrganizationAdmin = async (
  organizationId: string,
  input: AddOrganizationAdminInput,
  superAdminId: string,
) => {
  // Verify that the organization exists and is active.
  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    status: "ACTIVE",
  })
    .select("_id name email")
    .lean();

  if (!organization) {
    throw new AppError(
      "Organization does not exist or is not active.",
      404,
      "ORGANIZATION_NOT_FOUND",
    );
  }

  // Prevent using the organization's contact email as an admin email.
  if (input.email === organization.email) {
    throw new AppError(
      "Organization email cannot also be used as an admin email.",
      409,
      "DUPLICATE_ADMIN_EMAIL",
    );
  }

  // Check whether the admin email already exists.
  const existingAdmin = await OrganizationAdminModel.findOne({
    email: input.email,
  })
    .select("_id")
    .lean();

  if (existingAdmin) {
    throw new AppError(
      "An Organization Admin with this email already exists.",
      409,
      "ADMIN_ALREADY_EXISTS",
    );
  }

  // Check whether the email belongs to a Super Admin.
  const existingSuperAdmin = await SuperAdminModel.findOne({
    email: input.email,
  })
    .select("_id")
    .lean();

  if (existingSuperAdmin) {
    throw new AppError(
      "A Super Admin email cannot be used as an Organization Admin email.",
      409,
      "ADMIN_ALREADY_EXISTS",
    );
  }

  let createdAdminId: mongoose.Types.ObjectId | null = null;
  let createdInvitationId: mongoose.Types.ObjectId | null = null;

  try {
    // Create the additional Organization Admin.
    const admin = await OrganizationAdminModel.create({
      ...input,
      organizationId: organization._id,
      role: "ORG_ADMIN",
      status: "INVITED",
      emailVerified: false,
    });

    createdAdminId = admin._id;

    // Generate invitation token and expiry.
    const invitationToken = generateInvitationToken();

    const expiresAt = new Date(
      Date.now() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000,
    );

    // Store only the hashed invitation token.
    const invitation = await OrganizationInvitationModel.create({
      organizationId: organization._id,
      organizationAdminId: admin._id,
      email: admin.email,
      tokenHash: hashInvitationToken(invitationToken),
      expiresAt,
      createdBy: new mongoose.Types.ObjectId(superAdminId),
    });

    createdInvitationId = invitation._id;

    return {
      organization: {
        organizationId: organization._id.toString(),
        name: organization.name,
      },
      admin: {
        adminId: admin._id.toString(),
        name: admin.name,
        email: admin.email,
        invitationToken,
        expiresAt,
      },
    };
  } catch (error) {
    // Compensating rollback if invitation creation fails.
    if (createdInvitationId) {
      await OrganizationInvitationModel.deleteOne({
        _id: createdInvitationId,
      });
    }

    if (createdAdminId) {
      await OrganizationAdminModel.deleteOne({
        _id: createdAdminId,
      });
    }

    throw error;
  }
};
