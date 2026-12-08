import { Router } from "express";

import superAdminAuthRoutes from "../modules/super-admin/routes/super-admin-auth.routes.js";
import authRoutes from "../shared/auth/routes/auth.routes.js";
import organizationRoutes from "../modules/organization-admin/routes/organization.routes.js";
import organizationInvitationRoutes from "../modules/organization-admin/routes/organization-invitation.routes.js";
import organizationAdminAuthRoutes from "../modules/organization-admin/routes/organization-admin-auth.routes.js";
import organizationAdminRoutes from "../modules/organization-admin/routes/organization-admin.routes.js";

const router = Router();

router.use("/super-admin/auth", superAdminAuthRoutes);
router.use("/super-admin/organizations", organizationRoutes);
router.use("/organization-admin/invitations", organizationInvitationRoutes);
router.use("/organization-admin/auth", organizationAdminAuthRoutes);
router.use("/organization-admin", organizationAdminRoutes);
router.use("/auth", authRoutes);

export default router;
