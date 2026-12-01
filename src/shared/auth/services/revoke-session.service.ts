import mongoose from "mongoose";

import AuthSessionModel from "../models/auth-session.model.js";

export const revokeSpecificSession = async (
  userId: string,
  userRole: string,
  targetSessionId: string,
): Promise<boolean> => {
  // Validate the requested session ID.
  if (!mongoose.isValidObjectId(targetSessionId)) {
    return false;
  }

  const result = await AuthSessionModel.collection.updateOne(
    {
      _id: new mongoose.Types.ObjectId(targetSessionId),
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

  return result.modifiedCount === 1;
};
