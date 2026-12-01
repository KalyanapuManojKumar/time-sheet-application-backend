import { Router } from "express";

import { refreshTokenController } from "../controllers/refresh-token.controller.js";
import { logoutController } from "../controllers/logout.controller.js";
import { logoutAllController } from "../controllers/logout-all.controller.js";
import { sessionListController } from "../controllers/session-list.controller.js";
import { revokeSessionController } from "../controllers/revoke-session.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Refresh access and refresh tokens.
router.post("/refresh", refreshTokenController);

// Logout from the current device.
router.post("/logout", authenticate, logoutController);

// Logout from all devices.
router.post("/logout-all", authenticate, logoutAllController);

// Get all active sessions belonging to the authenticated user.
router.get("/sessions", authenticate, sessionListController);

// Revoke a specific device session.
router.delete("/sessions/:sessionId", authenticate, revokeSessionController);

export default router;
