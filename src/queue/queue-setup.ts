import { getRabbitChannel } from "./rabbitmq.js";
import { QUEUE_NAMES } from "./queue.constants.js";

// ============================================================
// DECLARE RABBITMQ QUEUES
// ============================================================

export const setupQueues = async (): Promise<void> => {
  const channel = getRabbitChannel();

  await channel.assertQueue(QUEUE_NAMES.AUTH_EMAIL, {
    durable: true,
  });

  console.log(`RabbitMQ queue declared: ${QUEUE_NAMES.AUTH_EMAIL}`);
};
