import type { RequestHandler } from "express";

import OrganizationAdminModel from "../models/organization-admin.model.js";
import OrganizationModel from "../models/organization.model.js";

import { AppError } from "../../../shared/errors/app-error.js";
import { HTTP_STATUS } from "../../../shared/constants/http-status.js";

export const loadOrganizationContext: RequestHandler = async (
  req,
  _res,
  next,
) => {
  if (!req.auth || req.auth.role !== "ORG_ADMIN") {
    throw new AppError(
      "Organization Admin authentication required.",
      HTTP_STATUS.UNAUTHORIZED,
      "AUTHENTICATION_REQUIRED",
    );
  }

  const admin = await OrganizationAdminModel.findOne({
    _id: req.auth.userId,
    role: "ORG_ADMIN",
    status: "ACTIVE",
  }).select("organizationId");

  if (!admin) {
    throw new AppError(
      "Organization Admin account is not active or does not exist.",
      HTTP_STATUS.FORBIDDEN,
      "ORGANIZATION_ADMIN_INACTIVE",
    );
  }

  const organization = await OrganizationModel.findOne({
    _id: admin.organizationId,
    status: "ACTIVE",
  }).select("_id");

  if (!organization) {
    throw new AppError(
      "Organization is not active or does not exist.",
      HTTP_STATUS.FORBIDDEN,
      "ORGANIZATION_INACTIVE",
    );
  }

  req.organizationId = organization._id.toString();

  next();
};
