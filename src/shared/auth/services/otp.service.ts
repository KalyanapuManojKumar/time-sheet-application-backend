import { createHmac, randomInt } from "node:crypto";

import { env } from "../../../config/env.js";
import { redis } from "../../../redis/redis.js";
import { OTP_CONFIG } from "../../constants/otp-config.js";

// ============================================================
// OTP HASH GENERATOR
// ============================================================

const generateOtpHash = (adminId: string, otp: string): string => {
  return createHmac("sha256", env.OTP_HASH_SECRET)
    .update(`${adminId}:${otp}`)
    .digest("hex");
};

// ============================================================
// REDIS LUA SCRIPT - ATOMIC OTP VERIFICATION
// ============================================================

const VERIFY_OTP_SCRIPT = `
local storedHash = redis.call("GET", KEYS[1])

if not storedHash then
    return 0
end

local attempts = tonumber(redis.call("GET", KEYS[2]) or "0")
local maxAttempts = tonumber(ARGV[2])

if attempts >= maxAttempts then
    redis.call("DEL", KEYS[1], KEYS[2])
    return 3
end

if storedHash == ARGV[1] then
    redis.call("DEL", KEYS[1], KEYS[2])
    return 1
end

local currentAttempts = redis.call("INCR", KEYS[2])

if currentAttempts == 1 then
    redis.call("EXPIRE", KEYS[2], tonumber(ARGV[3]))
end

if currentAttempts >= maxAttempts then
    redis.call("DEL", KEYS[1], KEYS[2])
    return 3
end

return 2
`;

// ============================================================
// GENERATE AND STORE LOGIN OTP WITH RESEND COOLDOWN
// ============================================================

const STORE_OTP_SCRIPT = `
if redis.call("EXISTS", KEYS[3]) == 1 then
    return 0
end

redis.call(
    "SET",
    KEYS[1],
    ARGV[1],
    "EX",
    tonumber(ARGV[2])
)

redis.call("DEL", KEYS[2])

redis.call(
    "SET",
    KEYS[3],
    "1",
    "EX",
    tonumber(ARGV[3])
)

return 1
`;

export const generateAndStoreOtp = async (adminId: string) => {
  // 1. Generate secure OTP
  const otp = randomInt(OTP_CONFIG.MIN_VALUE, OTP_CONFIG.MAX_VALUE).toString();

  // 2. Generate OTP hash
  const otpHash = generateOtpHash(adminId, otp);

  // 3. Prepare Redis keys
  const otpKey = `${OTP_CONFIG.REDIS_KEYS.OTP}${adminId}`;

  const attemptsKey = `${OTP_CONFIG.REDIS_KEYS.ATTEMPTS}${adminId}`;

  const cooldownKey = `${OTP_CONFIG.REDIS_KEYS.COOLDOWN}${adminId}`;

  // 4. Atomically store OTP and enforce cooldown
  const result = await redis.eval(
    STORE_OTP_SCRIPT,
    3,
    otpKey,
    attemptsKey,
    cooldownKey,
    otpHash,
    OTP_CONFIG.EXPIRY_SECONDS,
    OTP_CONFIG.RESEND_COOLDOWN_SECONDS,
  );

  // 5. Handle cooldown
  if (Number(result) === 0) {
    return {
      status: "COOLDOWN" as const,
    };
  }

  // 6. Return OTP temporarily for email delivery
  return {
    status: "CREATED" as const,
    otp,
    expiresIn: OTP_CONFIG.EXPIRY_SECONDS,
  };
};

// ============================================================
// VERIFY LOGIN OTP
// ============================================================

export const verifyOtp = async (
  adminId: string,
  otp: string,
): Promise<
  "VERIFIED" | "INVALID_OTP" | "OTP_EXPIRED" | "OTP_LIMIT_EXCEEDED"
> => {
  if (!/^\d{6}$/.test(otp)) {
    return "INVALID_OTP";
  }

  const otpKey = `${OTP_CONFIG.REDIS_KEYS.OTP}${adminId}`;

  const attemptsKey = `${OTP_CONFIG.REDIS_KEYS.ATTEMPTS}${adminId}`;

  const otpHash = generateOtpHash(adminId, otp);

  const result = await redis.eval(
    VERIFY_OTP_SCRIPT,
    2,
    otpKey,
    attemptsKey,
    otpHash,
    OTP_CONFIG.MAX_ATTEMPTS,
    OTP_CONFIG.EXPIRY_SECONDS,
  );

  switch (Number(result)) {
    case 1:
      return "VERIFIED";

    case 2:
      return "INVALID_OTP";

    case 3:
      return "OTP_LIMIT_EXCEEDED";

    default:
      return "OTP_EXPIRED";
  }
};
