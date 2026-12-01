import pino from "pino";
import { join } from "node:path";

import { env } from "../../config/env.js";

// ============================================================
// CENTRALIZED LOGGER FACTORY
// ============================================================

const isDevelopment = env.NODE_ENV === "development";

export const createLogger = (category: string) => {
  const targets: pino.TransportTargetOptions[] = [
    {
      target: "pino-roll",
      level: isDevelopment ? "debug" : "info",
      options: {
        file: join(process.cwd(), "logs", category, category),
        frequency: "daily",
        dateFormat: "yyyy-MM-dd",
        extension: "log",
        mkdir: true,
        limit: {
          count: 30,
        },
      },
    },
  ];

  if (isDevelopment) {
    targets.push({
      target: "pino-pretty",
      level: "debug",
      options: {
        colorize: true,
        translateTime: "SYS:standard",
        ignore: "pid,hostname",
      },
    });
  }

  const transport = pino.transport({
    targets,
  });

  // ============================================================
  // TRANSPORT DIAGNOSTICS
  // ============================================================

  transport.on("ready", () => {
    console.log(`[LOGGER] ${category} transport ready`);
  });

  transport.on("error", (error) => {
    console.error(`[LOGGER] ${category} transport error:`, error);
  });

  return pino(
    {
      level: isDevelopment ? "debug" : "info",
      timestamp: pino.stdTimeFunctions.isoTime,
      redact: {
        paths: [
          "password",
          "passwordHash",
          "otp",
          "accessToken",
          "refreshToken",
          "authorization",
          "cookie",
          "set-cookie",
          "req.headers.authorization",
          "req.headers.cookie",
          "req.body.password",
          "req.body.otp",
        ],
        censor: "[REDACTED]",
      },
    },
    transport,
  );
};
