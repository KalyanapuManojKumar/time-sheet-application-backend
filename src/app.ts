import express from "express";
import cookieParser from "cookie-parser";
import { randomUUID } from "node:crypto";
import { pinoHttp } from "pino-http";

import errorHandler from "./middlewares/error-handler.middleware.js";
import apiRoutes from "./routes/index.route.js";
import { apiLogger } from "./shared/logger/loggers.js";
import notFoundHandler from "./middlewares/not-found.middleware.js";
import { HTTP_STATUS } from "./shared/constants/http-status.js";

const app = express();

// ============================================================
// HTTP REQUEST LOGGER
// ============================================================

app.use(
  pinoHttp({
    logger: apiLogger,
    autoLogging: true,

    genReqId: () => randomUUID(),

    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url,
          remoteAddress: req.remoteAddress,
        };
      },

      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },

    customProps: (req) => ({
      requestId: req.id,
    }),
  }),
);

// ============================================================
// MIDDLEWARE
// ============================================================

app.use(express.json());
app.use(cookieParser());

// ============================================================
// HEALTH CHECK ROUTE
// ============================================================

app.get("/", (_req, res) => {
  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: "Timesheet Management API is running",
  });
});

// ============================================================
// API ROUTES
// ============================================================

app.use("/api/v1", apiRoutes);

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// ============================================================
// GLOBAL ERROR HANDLER
// ============================================================

app.use(errorHandler);

export default app;
