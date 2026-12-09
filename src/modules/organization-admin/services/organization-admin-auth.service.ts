import argon2 from "argon2";

import OrganizationAdminModel from "../models/organization-admin.model.js";
import type { OrganizationAdminLoginInput } from "../validators/organization-admin-auth.validator.js";
import { USER_ROLES } from "../../../shared/constants/auth.constants.js";
import { ORGANIZATION_ADMIN_STATUS } from "../constants/organization.constants.js";

// ============================================================
// ORGANIZATION ADMIN AUTHENTICATION SERVICE
// ============================================================

export const verifyOrganizationAdminCredentials = async (
  credentials: OrganizationAdminLoginInput,
) => {
  // 1. Find Organization Admin and explicitly retrieve passwordHash.
  const admin = await OrganizationAdminModel.findOne({
    email: credentials.email,
    role: USER_ROLES.ORG_ADMIN,
  }).select("+passwordHash");

  // 2. Reject invalid credentials.
  if (
    !admin ||
    admin.status !== ORGANIZATION_ADMIN_STATUS.ACTIVE ||
    !admin.passwordHash
  ) {
    return null;
  }

  // 3. Verify password using Argon2.
  const isPasswordValid = await argon2.verify(
    admin.passwordHash,
    credentials.password,
  );

  if (!isPasswordValid) {
    return null;
  }

  // 4. Return only required account information.
  return {
    adminId: admin._id.toString(),
    organizationId: admin.organizationId.toString(),
    email: admin.email,
    role: admin.role,
    emailVerified: admin.emailVerified,
  };
};
