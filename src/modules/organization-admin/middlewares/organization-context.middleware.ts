import type { RequestHandler } from "express";

import OrganizationAdminModel from "../models/organization-admin.model.js";
import OrganizationModel from "../models/organization.model.js";

import { AppError } from "../../../shared/errors/app-error.js";
import { HTTP_STATUS } from "../../../shared/constants/http-status.js";
import { ERROR_CODES } from "../../../shared/constants/error-codes.js";
import { USER_ROLES } from "../../../shared/constants/auth.constants.js";
import {
  ORGANIZATION_ADMIN_STATUS,
  ORGANIZATION_STATUS,
} from "../constants/organization.constants.js";

export const loadOrganizationContext: RequestHandler = async (
  req,
  _res,
  next,
) => {
  if (!req.auth || req.auth.role !== USER_ROLES.ORG_ADMIN) {
    throw new AppError(
      "Organization Admin authentication required.",
      HTTP_STATUS.UNAUTHORIZED,
      ERROR_CODES.AUTHENTICATION_REQUIRED,
    );
  }

  const admin = await OrganizationAdminModel.findOne({
    _id: req.auth.userId,
    role: USER_ROLES.ORG_ADMIN,
    status: ORGANIZATION_ADMIN_STATUS.ACTIVE,
  }).select("organizationId");

  if (!admin) {
    throw new AppError(
      "Organization Admin account is not active or does not exist.",
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.ORGANIZATION_ADMIN_INACTIVE,
    );
  }

  const organization = await OrganizationModel.findOne({
    _id: admin.organizationId,
    status: ORGANIZATION_STATUS.ACTIVE,
  }).select("_id");

  if (!organization) {
    throw new AppError(
      "Organization is not active or does not exist.",
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.ORGANIZATION_INACTIVE,
    );
  }

  req.organizationId = organization._id.toString();

  next();
};
