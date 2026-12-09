import { z } from "zod";
import {
  ORGANIZATION_COMPANY_SIZES,
  ORGANIZATION_CONFIG,
} from "../constants/organization.constants.js";

const organizationAddressSchema = z.object({
  addressLine1: z.string().trim().min(1).max(150),
  addressLine2: z.string().trim().max(150).optional(),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  country: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(2).max(20),
});

export const organizationAdminInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Invalid admin email address" })),
  phone: z.string().trim().min(5).max(20).optional(),
});

export const addOrganizationAdminSchema = organizationAdminInputSchema;

export const createOrganizationSchema = z.object({
  organization: z.object({
    name: z.string().trim().min(2).max(120),
    legalName: z.string().trim().max(150).optional(),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email({ error: "Invalid organization email address" })),
    phone: z.string().trim().min(5).max(20),
    alternatePhone: z.string().trim().min(5).max(20).optional(),
    website: z.string().trim().pipe(z.url()).optional(),
    industry: z.string().trim().max(100).optional(),
    companySize: z.enum(ORGANIZATION_COMPANY_SIZES).optional(),
    registrationNumber: z.string().trim().max(100).optional(),
    gstNumber: z.string().trim().max(30).optional(),
    address: organizationAddressSchema,
  }),

  admins: z
    .array(organizationAdminInputSchema)
    .min(1, "At least one Organization Admin is required")
    .max(
      ORGANIZATION_CONFIG.MAX_ADMINS,
      `Maximum ${ORGANIZATION_CONFIG.MAX_ADMINS} Organization Admins can be added`,
    ),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;

export type AddOrganizationAdminInput = z.infer<
  typeof addOrganizationAdminSchema
>;
