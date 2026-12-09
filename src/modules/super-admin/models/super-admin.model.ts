import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";
import {
  ACCOUNT_STATUS,
  USER_ROLES,
} from "../../../shared/constants/auth.constants.js";
// ============================================================
// SUPER ADMIN SCHEMA
// ============================================================

const superAdminSchema = new Schema(
  {
    // Super Admin email address
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Argon2id hashed password
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    // User role
    role: {
      type: String,
      enum: [USER_ROLES.SUPER_ADMIN],
      default: USER_ROLES.SUPER_ADMIN,
      immutable: true,
      required: true,
    },

    // Account status
    status: {
      type: String,
      enum: Object.values(ACCOUNT_STATUS),
      default: ACCOUNT_STATUS.ACTIVE,
      required: true,
    },

    // Email verification status
    emailVerified: {
      type: Boolean,
      default: false,
      required: true,
    },

    // Last successful login timestamp
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// ============================================================
// TYPES
// ============================================================

export type SuperAdmin = InferSchemaType<typeof superAdminSchema>;

// ============================================================
// MODEL
// ============================================================

const SuperAdminModel = mongoose.model("SuperAdmin", superAdminSchema);

export default SuperAdminModel;
