
import { Redis } from "ioredis";
import { env } from "../config/env.js";

// Create Redis client
const redis = new Redis(env.REDIS_URL, {
    lazyConnect: true,
    maxRetriesPerRequest: 3,
});

// Redis connection event listeners
redis.on("connect", () => {
    console.log("Redis connecting...");
});

redis.on("ready", () => {
    console.log("Redis connected successfully");
});

redis.on("error", (error) => {
    console.error("Redis connection error:", error);
});

redis.on("close", () => {
    console.warn("Redis connection closed");
});

redis.on("reconnecting", () => {
    console.log("Redis reconnecting...");
});

// Redis connection function
const connectRedis = async (): Promise<void> => {
    try {
        if (redis.status === "wait") {
            await redis.connect();
        }

        console.log("Redis connection established");
    } catch (error) {
        console.error("Redis connection failed:", error);
        throw error;
    }
};

export { redis };
export default connectRedis;
