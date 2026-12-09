import SuperAdminModel from "../models/super-admin.model.js";
import { verifyOtp } from "../../../shared/auth/services/otp.service.js";
import { ACCOUNT_STATUS } from "../../../shared/constants/auth.constants.js";

// ============================================================
// OTP VERIFICATION RESULT
// ============================================================

export type SuperAdminOtpVerificationResult =
  | "VERIFIED"
  | "INVALID_OTP"
  | "OTP_EXPIRED"
  | "OTP_LIMIT_EXCEEDED";

// ============================================================
// VERIFY SUPER ADMIN OTP
// ============================================================

export const verifySuperAdminOtp = async (
  adminId: string,
  otp: string,
): Promise<SuperAdminOtpVerificationResult> => {
  // 1. Find the Super Admin account.
  const admin = await SuperAdminModel.findById(adminId);

  // 2. Ensure the account exists and is active.
  if (!admin || admin.status !== ACCOUNT_STATUS.ACTIVE) {
    return "INVALID_OTP";
  }

  // 3. Verify the OTP stored in Redis.
  const verificationResult = await verifyOtp(adminId, otp);

  // 4. Mark the email as verified after successful OTP verification.
  if (verificationResult === "VERIFIED" && !admin.emailVerified) {
    admin.emailVerified = true;
    await admin.save();
  }

  return verificationResult;
};
