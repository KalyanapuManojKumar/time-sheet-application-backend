import { Router } from "express";

import superAdminAuthRoutes from "../modules/super-admin/routes/super-admin-auth.routes.js";
import authRoutes from "../shared/auth/routes/auth.routes.js";

const router = Router();

router.use("/super-admin/auth", superAdminAuthRoutes);
router.use("/auth", authRoutes);

export default router;
