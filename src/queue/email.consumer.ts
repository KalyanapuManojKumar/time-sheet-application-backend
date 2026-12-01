import { getRabbitChannel } from "./rabbitmq.js";
import { QUEUE_NAMES } from "./queue.constants.js";
import { sendEmail } from "../modules/notification/services/email.service.js";
import type { EmailJob } from "./email.producer.js";

// ============================================================
// START EMAIL CONSUMER
// ============================================================

export const startEmailConsumer = async (): Promise<void> => {
  const channel = getRabbitChannel();

  // Process a maximum of 5 unacknowledged messages at a time.
  await channel.prefetch(5);

  console.log("Starting RabbitMQ email consumer...");

  await channel.consume(
    QUEUE_NAMES.AUTH_EMAIL,
    async (message) => {
      if (!message) {
        return;
      }

      try {
        // Convert RabbitMQ message into an email job.
        const emailJob = JSON.parse(message.content.toString()) as EmailJob;

        // Basic payload validation.
        if (!emailJob.to || !emailJob.subject || !emailJob.html) {
          throw new Error("Invalid email job payload");
        }

        // Send email through Nodemailer.
        await sendEmail(emailJob);

        // Acknowledge only after successful email delivery.
        channel.ack(message);

        console.log(`Email sent successfully to: ${emailJob.to}`);
      } catch (error) {
        console.error("Email processing failed:", error);

        // Requeue the message for another attempt.
        channel.nack(message, false, true);
      }
    },
    {
      noAck: false,
    },
  );

  console.log("RabbitMQ email consumer started successfully");
};
