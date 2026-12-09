import { createHash, randomBytes } from "node:crypto";
import { ORGANIZATION_CONFIG } from "../constants/organization.constants.js";

// Generate a cryptographically secure invitation token.
export const generateInvitationToken = (): string => {
  return randomBytes(ORGANIZATION_CONFIG.INVITATION_TOKEN_BYTES).toString(
    "hex",
  );
};

// Hash the invitation token before storing it in MongoDB.
export const hashInvitationToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};
