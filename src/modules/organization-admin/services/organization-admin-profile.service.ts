import OrganizationModel from "../models/organization.model.js";

import { AppError } from "../../../shared/errors/app-error.js";
import { HTTP_STATUS } from "../../../shared/constants/http-status.js";
import { ERROR_CODES } from "../../../shared/constants/error-codes.js";
import { ORGANIZATION_STATUS } from "../constants/organization.constants.js";

export const getOrganizationProfile = async (organizationId: string) => {
  // Retrieve the active organization using the authenticated organization ID.
  const organization = await OrganizationModel.findOne({
    _id: organizationId,
    status: ORGANIZATION_STATUS.ACTIVE,
  })
    .select(
      "name legalName email phone alternatePhone website industry companySize registrationNumber gstNumber address status createdAt updatedAt",
    )
    .lean();

  if (!organization) {
    throw new AppError(
      "Organization not found or inactive.",
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODES.ORGANIZATION_NOT_FOUND,
    );
  }

  // Return only the organization profile fields.
  return {
    organizationId: organization._id.toString(),
    name: organization.name,
    legalName: organization.legalName,
    email: organization.email,
    phone: organization.phone,
    alternatePhone: organization.alternatePhone,
    website: organization.website,
    industry: organization.industry,
    companySize: organization.companySize,
    registrationNumber: organization.registrationNumber,
    gstNumber: organization.gstNumber,
    address: organization.address,
    status: organization.status,
    createdAt: organization.createdAt,
    updatedAt: organization.updatedAt,
  };
};
