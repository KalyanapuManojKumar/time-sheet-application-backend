import { verifyEmailConnection } from "../modules/notification/services/email.service.js";

const verifySMTP = async (): Promise<void> => {
  try {
    console.log("Checking SMTP connection...");

    await verifyEmailConnection();

    console.log("SMTP verification completed successfully.");
  } catch (error) {
    console.error("SMTP verification failed:", error);
    process.exitCode = 1;
  }
};

await verifySMTP();
