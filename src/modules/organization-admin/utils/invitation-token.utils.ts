import { createHash, randomBytes } from "node:crypto";

// Generate a cryptographically secure invitation token.
export const generateInvitationToken = (): string => {
  return randomBytes(32).toString("hex");
};

// Hash the invitation token before storing it in MongoDB.
export const hashInvitationToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};
