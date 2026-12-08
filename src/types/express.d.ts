import type { AuthenticatedUser } from "../shared/auth/types/auth.types.ts";

declare global {
  namespace Express {
    interface Request {
      auth?: AuthenticatedUser;
      organizationId?: string;
    }
  }
}

export {};
