import express from "express";
import errorHandler from "./middlewares/error-handler.middleware.js";
import cookieParser from "cookie-parser";
import apiRoutes from "./routes/index.route.js";

const app = express();

// ============================================================
// MIDDLEWARE
// ============================================================

// Parse incoming JSON requests
app.use(express.json());
app.use(cookieParser());

// ============================================================
// HEALTH CHECK ROUTE
// ============================================================

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Timesheet Management API is running",
  });
});

// ============================================================
// API ROUTES
// ============================================================

// API routes
app.use("/api/v1", apiRoutes);

// Global error handler - must be registered after routes
app.use(errorHandler);

// Export Express application
export default app;
