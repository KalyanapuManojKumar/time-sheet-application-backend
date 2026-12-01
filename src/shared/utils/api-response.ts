import type { Response } from "express";

// ============================================================
// STANDARD SUCCESS RESPONSE
// ============================================================

export const sendSuccess = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data?: T,
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
  });
};

// ============================================================
// STANDARD ERROR RESPONSE
// ============================================================

export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  code: string,
  errors?: unknown,
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    code,
    ...(errors !== undefined && { errors }),
  });
};
