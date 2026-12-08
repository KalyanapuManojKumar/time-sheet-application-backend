import { Router } from "express";

import {
  createOrganizationController,
  addOrganizationAdminController,
} from "../controllers/organization.controller.js";

import { authenticate } from "../../../shared/auth/middlewares/auth.middleware.js";
import { authorizeRoles } from "../../../shared/auth/middlewares/authorization.middleware.js";

import { validateRequest } from "../../../middlewares/request-validation.middleware.js";
import { createOrganizationSchema } from "../validators/organization.validator.js";

const router = Router();

// Create an organization and invite its admins.
router.post(
  "/",
  authenticate,
  authorizeRoles("SUPER_ADMIN"),
  validateRequest(createOrganizationSchema),
  createOrganizationController,
);
// Add an additional Organization Admin to an existing organization.
router.post(
  "/:organizationId/admins",
  authenticate,
  authorizeRoles("SUPER_ADMIN"),
  addOrganizationAdminController,
);

export default router;
