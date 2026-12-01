import { publishEmailJob } from "../../../queue/email.producer.js";
import { createOtpEmailTemplate } from "../templates/otp-email.template.js";

// ============================================================
// QUEUE OTP EMAIL
// ============================================================

export const queueOtpEmail = (
  email: string,
  otp: string,
  expiresIn: number,
): void => {
  // Generate the OTP email content.
  const emailTemplate = createOtpEmailTemplate({
    otp,
    expiresIn,
  });

  // Publish the email job to RabbitMQ.
  const published = publishEmailJob({
    to: email,
    subject: emailTemplate.subject,
    html: emailTemplate.html,
    text: emailTemplate.text,
  });

  // Handle local channel-buffer backpressure.
  if (!published) {
    throw new Error("Unable to publish OTP email to RabbitMQ");
  }
};
