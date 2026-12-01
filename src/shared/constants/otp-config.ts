export const OTP_CONFIG = {
  LENGTH: 6,

  // OTP validity: 5 minutes
  EXPIRY_SECONDS: 300,

  // Minimum time between OTP requests: 60 seconds
  RESEND_COOLDOWN_SECONDS: 60,

  // Maximum incorrect verification attempts
  MAX_ATTEMPTS: 5,

  // Redis key prefixes
  REDIS_KEYS: {
    OTP: "auth:otp:",
    ATTEMPTS: "auth:otp:attempts:",
    COOLDOWN: "auth:otp:cooldown:",
  },
} as const;
