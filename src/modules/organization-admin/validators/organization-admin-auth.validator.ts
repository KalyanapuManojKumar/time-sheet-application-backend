import { z } from "zod";

export const organizationAdminLoginSchema = z.object({
  email: z.email("Please provide a valid email address.").trim().toLowerCase(),

  password: z
    .string()
    .min(1, "Password is required.")
    .max(128, "Password must not exceed 128 characters."),
});

export type OrganizationAdminLoginInput = z.infer<
  typeof organizationAdminLoginSchema
>;
