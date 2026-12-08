import OrganizationAdminModel from "../models/organization-admin.model.js";
import OrganizationModel from "../models/organization.model.js";

import { verifyOtp } from "../../../shared/auth/services/otp.service.js";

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
  if (!admin || admin.status !== "ACTIVE" || admin.role !== "ORG_ADMIN") {
    return "INVALID_OTP";
  }

  // 3. Ensure the associated organization is active.
  const organization = await OrganizationModel.findById(
    admin.organizationId,
  ).select("status");

  if (!organization || organization.status !== "ACTIVE") {
    return "INVALID_OTP";
  }

  // 4. Verify the OTP stored in Redis.
  const verificationResult = await verifyOtp(adminId, otp);

  return verificationResult;
};
