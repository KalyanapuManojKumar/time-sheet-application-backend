import { createLogger } from "./logger.js";

export const applicationLogger = createLogger("application");

export const apiLogger = createLogger("api");

export const authenticationLogger = createLogger("authentication");

export const errorLogger = createLogger("errors");
