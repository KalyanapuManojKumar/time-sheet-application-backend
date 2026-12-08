import { Router } from "express";

import {
  organizationAdminLoginController,
  organizationAdminOtpVerificationController,
} from "../controllers/organization-admin-auth.controller.js";

const router = Router();

// Organization Admin email and password login.
router.post("/login", organizationAdminLoginController);

// Organization Admin OTP verification.
router.post("/verify-otp", organizationAdminOtpVerificationController);

export default router;
