import { Router } from "express";

import { authenticate } from "../../../shared/auth/middlewares/auth.middleware.js";
import { authorizeRoles } from "../../../shared/auth/middlewares/authorization.middleware.js";

import { loadOrganizationContext } from "../middlewares/organization-context.middleware.js";
import { getOrganizationProfileController } from "../controllers/organization-admin-profile.controller.js";

const router = Router();

// Organization Admin authentication and organization context.
router.use(authenticate, authorizeRoles("ORG_ADMIN"), loadOrganizationContext);
// Get authenticated Organization Admin's organization profile.
router.get("/profile", getOrganizationProfileController);

export default router;
