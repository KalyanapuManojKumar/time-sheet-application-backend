import mongoose from "mongoose";

import AuthSessionModel from "../models/auth-session.model.js";

export const revokeAllUserSessions = async (
  userId: string,
  userRole: string,
): Promise<number> => {
  const result = await AuthSessionModel.collection.updateMany(
    {
      userId: new mongoose.Types.ObjectId(userId),
      userRole,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
  );

  return result.modifiedCount;
};
