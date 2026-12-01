export const RESPONSE_MESSAGES = {
  // General
  SUCCESS: "Request completed successfully",
  INVALID_REQUEST: "Invalid request",
  INTERNAL_SERVER_ERROR: "Internal server error",
  RESOURCE_NOT_FOUND: "Requested resource not found",

  // Super Admin authentication
  SUPER_ADMIN: {
    LOGIN: {
      CREDENTIALS_VERIFIED: "Credentials verified. OTP verification required.",
      INVALID_CREDENTIALS: "Invalid email or password",
      INVALID_REQUEST: "Invalid login request",
      LOGIN_SUCCESS: "Super Admin login successful",
    },
  },

  // OTP
  OTP: {
    SENT: "OTP sent successfully",
    VERIFIED: "OTP verified successfully",
    INVALID: "Invalid OTP",
    EXPIRED: "OTP has expired",
    RESEND_COOLDOWN: "Please wait before requesting another OTP",
  },

  // Session
  SESSION: {
    CREATED: "Session created successfully",
    REVOKED: "Session revoked successfully",
    LOGGED_OUT: "Logged out successfully",
  },
} as const;
