
import mongoose from "mongoose";
import { env } from "../config/env.js";

// MongoDB connection event listeners
mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
});

mongoose.connection.on("error", (error) => {
    console.error("MongoDB error:", error);
});

const connectMongoDB = async (): Promise<void> => {
    try {
        const connection = await mongoose.connect(env.MONGODB_URI);

        console.log(
            `MongoDB connected successfully: ${connection.connection.host}`
        );
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        throw error;
    }
};

export default connectMongoDB;
