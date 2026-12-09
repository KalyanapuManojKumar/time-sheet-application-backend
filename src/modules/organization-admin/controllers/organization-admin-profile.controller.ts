import type { RequestHandler } from "express";

import { getOrganizationProfile } from "../services/organization-admin-profile.service.js";

import { AppError } from "../../../shared/errors/app-error.js";
import { sendSuccess } from "../../../shared/utils/api-response.js";

import { HTTP_STATUS } from "../../../shared/constants/http-status.js";
import { ERROR_CODES } from "../../../shared/constants/error-codes.js";

export const getOrganizationProfileController: RequestHandler = async (
  req,
  res,
) => {
  // 1. Get organization ID from authenticated organization context.
  const organizationId = req.organizationId;

  if (!organizationId) {
    throw new AppError(
      "Organization context is missing.",
      HTTP_STATUS.FORBIDDEN,
      ERROR_CODES.ORGANIZATION_CONTEXT_MISSING,
    );
  }

  // 2. Retrieve organization profile.
  const organization = await getOrganizationProfile(organizationId);

  // 3. Return organization profile.
  return sendSuccess(
    res,
    HTTP_STATUS.OK,
    "Organization profile retrieved successfully.",
    {
      organization,
    },
  );
};
