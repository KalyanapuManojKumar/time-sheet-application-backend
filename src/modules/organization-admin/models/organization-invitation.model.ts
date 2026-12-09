import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";
import { ORGANIZATION_INVITATION_STATUS } from "../constants/organization.constants.js";

const organizationInvitationSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      immutable: true,
    },
    organizationAdminId: {
      type: Schema.Types.ObjectId,
      ref: "OrganizationAdmin",
      required: true,
      immutable: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    tokenHash: {
      type: String,
      required: true,
      select: false,
    },
    status: {
      type: String,
      enum: Object.values(ORGANIZATION_INVITATION_STATUS),
      default: ORGANIZATION_INVITATION_STATUS.PENDING,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    acceptedAt: {
      type: Date,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "SuperAdmin",
      required: true,
      immutable: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Find pending invitations for an admin.
organizationInvitationSchema.index({
  organizationAdminId: 1,
  status: 1,
});

// Find invitations by organization.
organizationInvitationSchema.index({
  organizationId: 1,
  createdAt: -1,
});

export type OrganizationInvitation = InferSchemaType<
  typeof organizationInvitationSchema
>;

const OrganizationInvitationModel = mongoose.model(
  "OrganizationInvitation",
  organizationInvitationSchema,
);

export default OrganizationInvitationModel;
