import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";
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
      enum: ["SUPER_ADMIN"],
      default: "SUPER_ADMIN",
      immutable: true,
      required: true,
    },

    // Account status
    status: {
      type: String,
      enum: ["ACTIVE", "DISABLED"],
      default: "ACTIVE",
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
