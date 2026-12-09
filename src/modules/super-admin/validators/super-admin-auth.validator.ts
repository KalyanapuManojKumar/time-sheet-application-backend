import { z } from "zod";
import { AUTH_CONFIG } from "../../../shared/constants/auth-config.js";

// ============================================================
// SUPER ADMIN LOGIN VALIDATOR
// ============================================================

export const superAdminLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(
      z.email({
        error: "Invalid email address",
      }),
    ),

  password: z
    .string()
    .min(1, "Password is required")
    .max(
      AUTH_CONFIG.PASSWORD_MAX_LENGTH,
      `Password must not exceed ${AUTH_CONFIG.PASSWORD_MAX_LENGTH} characters`,
    ),
});

// ============================================================
// TYPES
// ============================================================

export type SuperAdminLoginInput = z.infer<typeof superAdminLoginSchema>;
