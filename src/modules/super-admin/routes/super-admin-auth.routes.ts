import { Router } from "express";

import { superAdminLoginController } from "../controllers/super-admin-auth.controller.js";
import { superAdminOtpVerificationController } from "../controllers/super-admin-auth.controller.js";

// ============================================================
// SUPER ADMIN AUTHENTICATION ROUTES
// ============================================================

const router = Router();

// Login
router.post("/login", superAdminLoginController);
router.post("/verify-otp", superAdminOtpVerificationController);

export default router;
