import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";
import { USER_ROLES } from "../../../shared/constants/auth.constants.js";
import {
  ORGANIZATION_ADMIN_STATUS,
} from "../constants/organization.constants.js";

const organizationAdminSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: null,
    },
    passwordHash: {
      type: String,
      default: null,
      select: false,
    },
    role: {
      type: String,
      enum: [USER_ROLES.ORG_ADMIN],
      default: USER_ROLES.ORG_ADMIN,
      immutable: true,
      required: true,
    },
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      immutable: true,
    },
    status: {
      type: String,
      enum: Object.values(ORGANIZATION_ADMIN_STATUS),
      default: ORGANIZATION_ADMIN_STATUS.INVITED,
      required: true,
    },
    emailVerified: {
      type: Boolean,
      default: false,
      required: true,
    },
    invitationAcceptedAt: {
      type: Date,
      default: null,
    },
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

export type OrganizationAdmin = InferSchemaType<typeof organizationAdminSchema>;

const OrganizationAdminModel = mongoose.model(
  "OrganizationAdmin",
  organizationAdminSchema,
);

export default OrganizationAdminModel;
