import { randomBytes } from "node:crypto";
import argon2 from "argon2";
import mongoose from "mongoose";

import { env } from "../config/env.js";
import connectMongoDB from "../database/mongodb.js";
import SuperAdminModel from "../modules/super-admin/models/super-admin.model.js";
import {
  ACCOUNT_STATUS,
  USER_ROLES,
} from "../shared/constants/auth.constants.js";

// ============================================================
// SEED INITIAL SUPER ADMIN
// ============================================================

const seedSuperAdmin = async (): Promise<void> => {
  try {
    // Connect to MongoDB
    await connectMongoDB();

    console.log("Checking existing Super Admin account...");

    // Check whether Super Admin already exists
    const existingAdmin = await SuperAdminModel.exists({
      email: env.SUPER_ADMIN_EMAIL,
    });

    if (existingAdmin) {
      console.log("Super Admin account already exists.");
      console.log("Seed operation skipped.");

      return;
    }

    // Generate cryptographically secure password
    const generatedPassword = randomBytes(32).toString("base64url");

    // Hash password using Argon2id
    const passwordHash = await argon2.hash(generatedPassword, {
      type: argon2.argon2id,
    });

    // Create Super Admin account
    await SuperAdminModel.create({
      email: env.SUPER_ADMIN_EMAIL,
      passwordHash,
      role: USER_ROLES.SUPER_ADMIN,
      status: ACCOUNT_STATUS.ACTIVE,
      emailVerified: false,
    });

    // Display initial credentials only after successful creation
    console.log("\n========================================");
    console.log("SUPER ADMIN CREATED SUCCESSFULLY");
    console.log("========================================");
    console.log(`Email: ${env.SUPER_ADMIN_EMAIL}`);
    console.log(`Generated Password: ${generatedPassword}`);
    console.log("========================================");
    console.log("IMPORTANT: Save this password securely.");
    console.log("It will not be displayed again.");
    console.log("========================================\n");
  } finally {
    // Close MongoDB connection
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

// ============================================================
// EXECUTION
// ============================================================

seedSuperAdmin().catch((error: unknown) => {
  console.error("Super Admin seed failed:", error);
  process.exitCode = 1;
});
