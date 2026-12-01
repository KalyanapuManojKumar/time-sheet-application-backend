import { getRabbitChannel } from "./rabbitmq.js";
import { QUEUE_NAMES } from "./queue.constants.js";

// ============================================================
// EMAIL JOB TYPE
// ============================================================

export interface EmailJob {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

// ============================================================
// PUBLISH EMAIL JOB
// ============================================================

export const publishEmailJob = (emailJob: EmailJob): boolean => {
  const channel = getRabbitChannel();

  const message = Buffer.from(JSON.stringify(emailJob));

  return channel.sendToQueue(QUEUE_NAMES.AUTH_EMAIL, message, {
    persistent: true,
    contentType: "application/json",
    timestamp: Date.now(),
  });
};
