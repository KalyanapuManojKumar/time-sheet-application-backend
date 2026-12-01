import amqp from "amqplib";

import { env } from "../config/env.js";

// ============================================================
// RABBITMQ CONNECTION TYPES
// ============================================================

type RabbitConnection = Awaited<ReturnType<typeof amqp.connect>>;

type RabbitChannel = Awaited<ReturnType<RabbitConnection["createChannel"]>>;

// ============================================================
// RABBITMQ CONNECTION STATE
// ============================================================

let connection: RabbitConnection | null = null;
let channel: RabbitChannel | null = null;

// ============================================================
// CONNECT TO RABBITMQ
// ============================================================

export const connectRabbitMQ = async (): Promise<void> => {
  try {
    // Prevent duplicate connections
    if (connection && channel) {
      return;
    }

    console.log("Connecting to RabbitMQ...");

    // Establish RabbitMQ connection
    const rabbitConnection = await amqp.connect(env.RABBITMQ_URL);

    connection = rabbitConnection;

    // Listen for connection errors
    rabbitConnection.on("error", (error) => {
      console.error("RabbitMQ connection error:", error);
    });

    // Handle unexpected connection closure
    rabbitConnection.on("close", () => {
      console.warn("RabbitMQ connection closed");

      connection = null;
      channel = null;
    });

    // Create a communication channel
    const rabbitChannel = await rabbitConnection.createChannel();

    channel = rabbitChannel;

    // Listen for channel errors
    rabbitChannel.on("error", (error) => {
      console.error("RabbitMQ channel error:", error);
    });

    rabbitChannel.on("close", () => {
      console.warn("RabbitMQ channel closed");
      channel = null;
    });

    console.log("RabbitMQ connected successfully");
    console.log("RabbitMQ channel created successfully");
  } catch (error) {
    connection = null;
    channel = null;

    console.error("RabbitMQ connection failed:", error);

    throw error;
  }
};

// ============================================================
// GET RABBITMQ CHANNEL
// ============================================================

export const getRabbitChannel = (): RabbitChannel => {
  if (!channel) {
    throw new Error("RabbitMQ channel is not initialized");
  }

  return channel;
};

// ============================================================
// CLOSE RABBITMQ CONNECTION
// ============================================================

export const closeRabbitMQ = async (): Promise<void> => {
  if (channel) {
    await channel.close();
    channel = null;
  }

  if (connection) {
    await connection.close();
    connection = null;
  }

  console.log("RabbitMQ connection closed");
};
