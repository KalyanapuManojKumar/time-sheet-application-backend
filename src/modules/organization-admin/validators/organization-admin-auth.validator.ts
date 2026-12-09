import { z } from "zod";
import { AUTH_CONFIG } from "../../../shared/constants/auth-config.js";

export const organizationAdminLoginSchema = z.object({
  email: z.email("Please provide a valid email address.").trim().toLowerCase(),

  password: z
    .string()
    .min(1, "Password is required.")
    .max(
      AUTH_CONFIG.PASSWORD_MAX_LENGTH,
      `Password must not exceed ${AUTH_CONFIG.PASSWORD_MAX_LENGTH} characters.`,
    ),
});

export type OrganizationAdminLoginInput = z.infer<
  typeof organizationAdminLoginSchema
>;
