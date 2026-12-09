import OrganizationAdminModel from "../models/organization-admin.model.js";
import OrganizationModel from "../models/organization.model.js";

import { verifyOtp } from "../../../shared/auth/services/otp.service.js";
import { USER_ROLES } from "../../../shared/constants/auth.constants.js";
import {
  ORGANIZATION_ADMIN_STATUS,
  ORGANIZATION_STATUS,
} from "../constants/organization.constants.js";

// ============================================================
// OTP VERIFICATION RESULT
// ============================================================

export type OrganizationAdminOtpVerificationResult =
  | "VERIFIED"
  | "INVALID_OTP"
  | "OTP_EXPIRED"
  | "OTP_LIMIT_EXCEEDED";

// ============================================================
// VERIFY ORGANIZATION ADMIN OTP
// ============================================================

export const verifyOrganizationAdminOtp = async (
  adminId: string,
  otp: string,
): Promise<OrganizationAdminOtpVerificationResult> => {
  // 1. Find the Organization Admin account.
  const admin = await OrganizationAdminModel.findById(adminId);

  // 2. Ensure the account exists and is active.
  if (
    !admin ||
    admin.status !== ORGANIZATION_ADMIN_STATUS.ACTIVE ||
    admin.role !== USER_ROLES.ORG_ADMIN
  ) {
    return "INVALID_OTP";
  }

  // 3. Ensure the associated organization is active.
  const organization = await OrganizationModel.findById(
    admin.organizationId,
  ).select("status");

  if (!organization || organization.status !== ORGANIZATION_STATUS.ACTIVE) {
    return "INVALID_OTP";
  }

  // 4. Verify the OTP stored in Redis.
  const verificationResult = await verifyOtp(adminId, otp);

  return verificationResult;
};
