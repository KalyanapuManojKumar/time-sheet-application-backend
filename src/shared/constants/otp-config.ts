const OTP_LENGTH = 6;

export const OTP_CONFIG = {
  LENGTH: OTP_LENGTH,
  MIN_VALUE: 10 ** (OTP_LENGTH - 1),
  MAX_VALUE: 10 ** OTP_LENGTH,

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
