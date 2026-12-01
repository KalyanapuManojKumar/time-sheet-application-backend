import { env } from "../config/env.js";

import { connectRabbitMQ, closeRabbitMQ } from "../queue/rabbitmq.js";

import { publishEmailJob } from "../queue/email.producer.js";

// ============================================================
// TEST EMAIL
// ============================================================

const testEmail = async (): Promise<void> => {
  try {
    await connectRabbitMQ();

    const published = publishEmailJob({
      to: env.SUPER_ADMIN_EMAIL,
      subject: "Timesheet Application - Email Test",
      html: `
                <div style="font-family: Arial, sans-serif; padding: 20px;">
                    <h2>RabbitMQ Email Test</h2>
                    <p>Your email notification system is working.</p>
                    <p>This email was processed through RabbitMQ and Nodemailer.</p>
                    <p>Regards,<br/>Timesheet Management System</p>
                </div>
            `,
      text: "Your RabbitMQ and Nodemailer email pipeline is working.",
    });

    if (!published) {
      throw new Error("RabbitMQ channel write buffer is full");
    }

    console.log("Test email job published to RabbitMQ.");
  } catch (error) {
    console.error("Test email publishing failed:", error);
    process.exitCode = 1;
  } finally {
    await closeRabbitMQ();
  }
};

await testEmail();
