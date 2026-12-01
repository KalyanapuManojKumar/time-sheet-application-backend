import mongoose from "mongoose";

import AuthSessionModel from "../models/auth-session.model.js";

export const revokeCurrentSession = async (
  userId: string,
  sessionId: string,
): Promise<boolean> => {
  const result = await AuthSessionModel.collection.updateOne(
    {
      _id: new mongoose.Types.ObjectId(sessionId),
      userId: new mongoose.Types.ObjectId(userId),
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
  );

  return result.modifiedCount === 1;
};
