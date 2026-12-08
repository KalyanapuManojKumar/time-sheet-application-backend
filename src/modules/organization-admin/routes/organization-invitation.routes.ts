import { Router } from "express";

import {
  validateOrganizationInvitationController,
  acceptOrganizationInvitationController,
} from "../controllers/organization-invitation.controller.js";

const router = Router();

// Validate an organization invitation.
router.post("/validate", validateOrganizationInvitationController);

// Accept invitation and activate Organization Admin account.
router.post("/accept", acceptOrganizationInvitationController);

export default router;
