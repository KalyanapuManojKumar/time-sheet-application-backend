import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";
import { USER_ROLES } from "../../constants/auth.constants.js";

const authSessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    userRole: {
      type: String,
      enum: Object.values(USER_ROLES),
      required: true,
    },

    // Store only the hash of the refresh token.
    refreshTokenHash: {
      type: String,
      required: true,
      select: false,
    },

    // Device and request information.
    userAgent: {
      type: String,
      default: null,
    },

    ipAddress: {
      type: String,
      default: null,
    },

    // Session expiration and revocation.
    expiresAt: {
      type: Date,
      required: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    lastUsedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

// Efficiently find active sessions belonging to a user.
authSessionSchema.index({
  userId: 1,
  userRole: 1,
  revokedAt: 1,
});

// Efficiently query expired sessions.
authSessionSchema.index({
  expiresAt: 1,
});

export type AuthSession = InferSchemaType<typeof authSessionSchema>;

const AuthSessionModel = mongoose.model<AuthSession>(
  "AuthSession",
  authSessionSchema,
);

export default AuthSessionModel;
