import { z } from "zod";

export const validateOrganizationInvitationSchema = z.object({
  token: z.string().trim().min(1, "Invitation token is required."),
});

export const acceptOrganizationInvitationSchema = z
  .object({
    token: z.string().trim().min(1, "Invitation token is required."),
    password: z
      .string()
      .min(8, "Password must contain at least 8 characters.")
      .max(128, "Password must not exceed 128 characters."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type ValidateOrganizationInvitationInput = z.infer<
  typeof validateOrganizationInvitationSchema
>;

export type AcceptOrganizationInvitationInput = z.infer<
  typeof acceptOrganizationInvitationSchema
>;
