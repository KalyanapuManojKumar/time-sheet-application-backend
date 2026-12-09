import argon2 from "argon2";

import SuperAdminModel from "../models/super-admin.model.js";
import type { SuperAdminLoginInput } from "../validators/super-admin-auth.validator.js";
import { ACCOUNT_STATUS } from "../../../shared/constants/auth.constants.js";

// ============================================================
// SUPER ADMIN AUTHENTICATION SERVICE
// ============================================================

export const verifySuperAdminCredentials = async (
  credentials: SuperAdminLoginInput,
) => {
  // Find Super Admin and explicitly retrieve passwordHash
  const admin = await SuperAdminModel.findOne({
    email: credentials.email,
  }).select("+passwordHash");

  // Return generic error for invalid credentials
  if (!admin) {
    throw new Error("Invalid email or password");
  }

  // Check account status
  if (admin.status !== ACCOUNT_STATUS.ACTIVE) {
    throw new Error("Invalid email or password");
  }

  // Verify password using Argon2
  const isPasswordValid = await argon2.verify(
    admin.passwordHash,
    credentials.password,
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  // Return only required account information
  return {
    adminId: admin._id.toString(),
    email: admin.email,
    role: admin.role,
    emailVerified: admin.emailVerified,
  };
};
