import type { UserRole } from "../../constants/auth.constants.js";

export interface AuthenticatedUser {
  userId: string;
  sessionId: string;
  role: UserRole;
}
