import nodemailer from "nodemailer";

import { env } from "../../../config/env.js";

// ============================================================
// EMAIL TRANSPORTER
// ============================================================

const emailTransporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

// ============================================================
// EMAIL MESSAGE TYPE
// ============================================================

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

// ============================================================
// SEND EMAIL
// ============================================================

export const sendEmail = async (email: EmailMessage): Promise<void> => {
  await emailTransporter.sendMail({
    from: env.SMTP_FROM,
    to: email.to,
    subject: email.subject,
    html: email.html,
    text: email.text,
  });
};

// ============================================================
// VERIFY SMTP CONNECTION
// ============================================================

export const verifyEmailConnection = async (): Promise<boolean> => {
  try {
    await emailTransporter.verify();

    console.log("SMTP connection verified successfully");

    return true;
  } catch (error) {
    console.error("SMTP connection verification failed:", error);

    throw error;
  }
};
