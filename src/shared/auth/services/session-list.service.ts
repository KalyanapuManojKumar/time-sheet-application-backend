import mongoose from "mongoose";

import AuthSessionModel from "../models/auth-session.model.js";

export const getActiveUserSessions = async (
  userId: string,
  userRole: string,
  currentSessionId: string,
) => {
  const now = new Date();

  const sessions = await AuthSessionModel.collection
    .find(
      {
        userId: new mongoose.Types.ObjectId(userId),
        userRole,
        revokedAt: null,
        expiresAt: { $gt: now },
      },
      {
        projection: {
          refreshTokenHash: 0,
        },
      },
    )
    .sort({ lastUsedAt: -1 })
    .toArray();

  return sessions.map((session) => ({
    sessionId: session._id.toString(),
    userAgent: session.userAgent,
    ipAddress: session.ipAddress,
    createdAt: session.createdAt,
    lastUsedAt: session.lastUsedAt,
    expiresAt: session.expiresAt,
    isCurrent: session._id.toString() === currentSessionId,
  }));
};
