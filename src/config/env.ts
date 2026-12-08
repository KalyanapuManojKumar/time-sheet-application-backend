import "dotenv/config";

import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  SUPER_ADMIN_EMAIL: z.email({
    error: "Invalid Super Admin email address",
  }),

  MONGODB_URI: z.string().min(1, "MongoDB URI is required"),

  REDIS_URL: z
    .url()
    .refine(
      (url) => url.startsWith("redis://") || url.startsWith("rediss://"),
      "Invalid Redis connection URL",
    )
    .default("redis://127.0.0.1:6379"),
  SMTP_HOST: z.string().min(1, "SMTP host is required"),

  SMTP_PORT: z.coerce.number().int().positive(),

  SMTP_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

  SMTP_USER: z.string().min(1, "SMTP username is required"),

  SMTP_PASS: z.string().min(1, "SMTP password is required"),

  SMTP_FROM: z.string().min(1, "SMTP sender is required"),

  OTP_HASH_SECRET: z
    .string()
    .min(32, "OTP hash secret must contain at least 32 characters"),
  RABBITMQ_URL: z
    .url()
    .refine(
      (url) => url.startsWith("amqp://") || url.startsWith("amqps://"),
      "Invalid RabbitMQ connection URL",
    ),
  JWT_ACCESS_SECRET: z
    .string()
    .min(64, "JWT access secret must be at least 64 characters"),

  JWT_REFRESH_SECRET: z
    .string()
    .min(64, "JWT refresh secret must be at least 64 characters"),

  FRONTEND_URL: z
    .url({
      error: "Invalid frontend application URL",
    })
    .refine(
      (url) => url.startsWith("http://") || url.startsWith("https://"),
      "Frontend URL must use HTTP or HTTPS",
    ),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error(
    "Invalid environment configuration:",
    z.treeifyError(parsedEnv.error),
  );

  process.exit(1);
}

export const env = parsedEnv.data;
