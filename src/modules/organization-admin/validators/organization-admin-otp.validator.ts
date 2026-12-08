import { z } from "zod";

export const organizationAdminOtpSchema = z.object({
  adminId: z.string().trim().min(1, "Admin ID is required."),

  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must contain exactly 6 digits."),
});

export type OrganizationAdminOtpInput = z.infer<
  typeof organizationAdminOtpSchema
>;
