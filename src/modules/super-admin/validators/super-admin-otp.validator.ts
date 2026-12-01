import { z } from "zod";

// ============================================================
// SUPER ADMIN OTP VERIFICATION VALIDATOR
// ============================================================

export const superAdminOtpSchema = z.object({
  adminId: z.string().min(1, "Admin ID is required"),

  otp: z
    .string()
    .length(6, "OTP must contain exactly 6 digits")
    .regex(/^\d{6}$/, "OTP must contain only digits"),
});

export type SuperAdminOtpInput = z.infer<typeof superAdminOtpSchema>;
