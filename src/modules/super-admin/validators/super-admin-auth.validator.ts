import { z } from "zod";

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
    .max(128, "Password must not exceed 128 characters"),
});

// ============================================================
// TYPES
// ============================================================

export type SuperAdminLoginInput = z.infer<typeof superAdminLoginSchema>;
