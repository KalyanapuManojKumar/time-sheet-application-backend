import { createHash } from "node:crypto";

/**
 * Creates a SHA-256 hash of a JWT token.
 *
 * JWTs contain sufficient cryptographic randomness,
 * so a password-style slow hash is not necessary here.
 */
export const hashToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};
