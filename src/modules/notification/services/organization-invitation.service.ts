import { env } from "../../../config/env.js";
import { publishEmailJob } from "../../../queue/email.producer.js";
import { createOrganizationInvitationTemplate } from "../templates/organization-invitation.template.js";

interface QueueOrganizationInvitationInput {
  organizationName: string;
  adminName: string;
  adminEmail: string;
  invitationToken: string;
  expiresInHours: number;
}

export const queueOrganizationInvitationEmail = ({
  organizationName,
  adminName,
  adminEmail,
  invitationToken,
  expiresInHours,
}: QueueOrganizationInvitationInput): void => {
  // Build the invitation URL using the configured frontend URL.
  const invitationUrl = new URL(
    "/organization-admin/accept-invitation",
    env.FRONTEND_URL,
  );

  invitationUrl.searchParams.set("token", invitationToken);

  // Generate the invitation email.
  const emailTemplate = createOrganizationInvitationTemplate({
    organizationName,
    adminName,
    invitationUrl: invitationUrl.toString(),
    expiresInHours,
  });

  // Publish the email job to RabbitMQ.
  const published = publishEmailJob({
    to: adminEmail,
    subject: emailTemplate.subject,
    html: emailTemplate.html,
    text: emailTemplate.text,
  });

  if (!published) {
    throw new Error(
      `Unable to publish organization invitation email for ${adminEmail}`,
    );
  }
};
