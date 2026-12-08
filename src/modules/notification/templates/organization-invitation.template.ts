interface OrganizationInvitationTemplateInput {
  organizationName: string;
  adminName: string;
  invitationUrl: string;
  expiresInHours: number;
}

// Escape untrusted values before inserting them into HTML.
const escapeHtml = (value: string): string => {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

export const createOrganizationInvitationTemplate = ({
  organizationName,
  adminName,
  invitationUrl,
  expiresInHours,
}: OrganizationInvitationTemplateInput) => {
  const safeOrganizationName = escapeHtml(organizationName);
  const safeAdminName = escapeHtml(adminName);
  const safeInvitationUrl = escapeHtml(invitationUrl);

  const subject = `You're invited to join ${organizationName}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>Organization Invitation</title>

  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #f3f5fb;
      font-family: Arial, Helvetica, sans-serif;
      -webkit-font-smoothing: antialiased;
    }

    table {
      border-spacing: 0;
      border-collapse: collapse;
    }

    img {
      border: 0;
      display: block;
      max-width: 100%;
    }

    .email-container {
      width: 100%;
      max-width: 620px;
    }

    .email-card {
      background-color: #ffffff;
      border-radius: 16px;
      overflow: hidden;
    }

    .content {
      padding: 42px 44px;
    }

    .invite-button {
      display: inline-block;
      background-color: #4f46e5;
      background-image: linear-gradient(135deg, #4f46e5, #2563eb);
      color: #ffffff !important;
      text-decoration: none;
      padding: 17px 38px;
      border-radius: 9px;
      font-size: 15px;
      font-weight: bold;
      letter-spacing: 0.2px;
    }

    .expiry-box {
      background-color: #fff8eb;
      border: 1px solid #fde7bd;
      border-radius: 10px;
      padding: 16px 18px;
    }

    .footer {
      padding: 25px 30px;
      background-color: #f8f9fc;
    }

    @media only screen and (max-width: 600px) {
      .email-container {
        width: 100% !important;
      }

      .content {
        padding: 30px 22px !important;
      }

      .header {
        padding: 32px 22px !important;
      }

      .invite-button {
        display: block !important;
        text-align: center !important;
        padding: 17px 20px !important;
      }

      .footer {
        padding: 22px 18px !important;
      }

      .main-heading {
        font-size: 25px !important;
      }
    }
  </style>
</head>

<body style="margin:0; padding:0; background-color:#f3f5fb;">

  <!-- Preheader -->
  <div style="
    display:none;
    font-size:1px;
    color:#f3f5fb;
    line-height:1px;
    max-height:0;
    max-width:0;
    opacity:0;
    overflow:hidden;
  ">
    You've been invited to join ${safeOrganizationName}
    as an Organization Admin.
  </div>

  <table role="presentation" width="100%"
    style="background-color:#f3f5fb; padding:35px 12px;">
    <tr>
      <td align="center">

        <table role="presentation"
          class="email-container"
          width="620"
          style="max-width:620px; width:100%;">

          <!-- Main Card -->
          <tr>
            <td class="email-card"
              style="
                background-color:#ffffff;
                border-radius:16px;
                overflow:hidden;
                box-shadow:0 8px 35px rgba(31,41,55,0.07);
              ">

              <!-- Header -->
              <table role="presentation" width="100%"
                style="
                  background-color:#3730a3;
                  background-image:linear-gradient(135deg,#3730a3,#2563eb);
                ">
                <tr>
                  <td class="header"
                    align="center"
                    style="padding:42px 35px;">

                    <div style="
                      width:54px;
                      height:54px;
                      line-height:54px;
                      background-color:rgba(255,255,255,0.16);
                      border:1px solid rgba(255,255,255,0.25);
                      border-radius:14px;
                      color:#ffffff;
                      font-size:25px;
                      font-weight:bold;
                      text-align:center;
                      margin:0 auto 20px;
                    ">
                      T
                    </div>

                    <p style="
                      margin:0 0 12px;
                      color:#dbeafe;
                      font-size:11px;
                      font-weight:bold;
                      letter-spacing:2px;
                      text-transform:uppercase;
                    ">
                      TIMESHEET MANAGEMENT
                    </p>

                    <h1 class="main-heading" style="
                      margin:0;
                      color:#ffffff;
                      font-size:30px;
                      line-height:1.3;
                      font-weight:700;
                    ">
                      You're Invited!
                    </h1>

                    <p style="
                      margin:12px 0 0;
                      color:#e0e7ff;
                      font-size:15px;
                      line-height:1.6;
                    ">
                      Your organization journey starts here.
                    </p>

                  </td>
                </tr>
              </table>

              <!-- Email Content -->
              <tr>
                <td class="content"
                  style="padding:42px 44px;">

                  <p style="
                    margin:0 0 12px;
                    color:#64748b;
                    font-size:14px;
                  ">
                    Hello,
                  </p>

                  <h2 style="
                    margin:0 0 20px;
                    color:#172554;
                    font-size:23px;
                    line-height:1.4;
                  ">
                    Welcome aboard, ${safeAdminName}!
                  </h2>

                  <p style="
                    margin:0 0 24px;
                    color:#475569;
                    font-size:15px;
                    line-height:1.8;
                  ">
                    Great news! You've been invited to join
                    <strong style="color:#1e293b;">
                      ${safeOrganizationName}
                    </strong>
                    as an <strong style="color:#1e293b;">
                      Organization Admin
                    </strong>.
                    We're excited to have you on board.
                  </p>

                  <!-- Organization Information -->
                  <table role="presentation" width="100%"
                    style="
                      background-color:#f8faff;
                      border:1px solid #e5eaf5;
                      border-radius:12px;
                      margin-bottom:28px;
                    ">
                    <tr>
                      <td style="padding:20px 22px;">

                        <p style="
                          margin:0 0 8px;
                          color:#64748b;
                          font-size:11px;
                          font-weight:bold;
                          letter-spacing:1px;
                          text-transform:uppercase;
                        ">
                          YOUR ORGANIZATION
                        </p>

                        <p style="
                          margin:0;
                          color:#1e293b;
                          font-size:19px;
                          font-weight:bold;
                          line-height:1.5;
                          word-break:break-word;
                        ">
                          ${safeOrganizationName}
                        </p>

                        <p style="
                          margin:6px 0 0;
                          color:#64748b;
                          font-size:13px;
                        ">
                          Organization Administrator
                        </p>

                      </td>
                    </tr>
                  </table>

                  <p style="
                    margin:0 0 22px;
                    color:#475569;
                    font-size:14px;
                    line-height:1.7;
                  ">
                    To get started, accept your invitation and
                    create a secure password for your account.
                  </p>

                  <!-- CTA Button -->
                  <table role="presentation" width="100%">
                    <tr>
                      <td align="center"
                        style="padding:5px 0 25px;">

                        <a
                          href="${safeInvitationUrl}"
                          target="_blank"
                          class="invite-button"
                          style="
                            display:inline-block;
                            background-color:#4f46e5;
                            background-image:linear-gradient(135deg,#4f46e5,#2563eb);
                            color:#ffffff;
                            text-decoration:none;
                            padding:17px 38px;
                            border-radius:9px;
                            font-size:15px;
                            font-weight:bold;
                          "
                        >
                          Accept Invitation &amp; Get Started
                          &nbsp; &#8594;
                        </a>

                      </td>
                    </tr>
                  </table>

                  <!-- Expiry Information -->
                  <table role="presentation" width="100%"
                    class="expiry-box"
                    style="
                      background-color:#fff8eb;
                      border:1px solid #fde7bd;
                      border-radius:10px;
                    ">
                    <tr>
                      <td style="padding:16px 18px;">

                        <p style="
                          margin:0 0 5px;
                          color:#92400e;
                          font-size:13px;
                          font-weight:bold;
                        ">
                          &#9200; Invitation Expiry
                        </p>

                        <p style="
                          margin:0;
                          color:#92400e;
                          font-size:13px;
                          line-height:1.6;
                        ">
                          This invitation is valid for
                          <strong>${expiresInHours} hours</strong>.
                          Please accept it before it expires.
                        </p>

                      </td>
                    </tr>
                  </table>

                  <!-- Fallback Link -->
                  <p style="
                    margin:28px 0 8px;
                    color:#64748b;
                    font-size:12px;
                    line-height:1.7;
                  ">
                    If the button above doesn't work, copy and
                    paste this link into your browser:
                  </p>

                  <p style="
                    margin:0;
                    font-size:12px;
                    line-height:1.7;
                    word-break:break-all;
                  ">
                    <a href="${safeInvitationUrl}"
                      style="color:#4f46e5; text-decoration:underline;">
                      ${safeInvitationUrl}
                    </a>
                  </p>

                  <p style="
                    margin:25px 0 0;
                    color:#64748b;
                    font-size:13px;
                    line-height:1.7;
                  ">
                    If you weren't expecting this invitation,
                    you can safely ignore this email.
                  </p>

                  <p style="
                    margin:25px 0 0;
                    color:#334155;
                    font-size:14px;
                    line-height:1.7;
                  ">
                    Best regards,<br>
                    <strong>Timesheet Management Team</strong>
                  </p>

                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td class="footer"
                  align="center"
                  style="
                    padding:25px 30px;
                    background-color:#f8f9fc;
                    border-top:1px solid #edf0f5;
                  ">

                  <p style="
                    margin:0 0 8px;
                    color:#64748b;
                    font-size:12px;
                  ">
                    This is an automated invitation email.
                    Please do not reply.
                  </p>

                  <p style="
                    margin:0;
                    color:#94a3b8;
                    font-size:11px;
                  ">
                    &copy; ${new Date().getFullYear()}
                    Timesheet Management. All rights reserved.
                  </p>

                </td>
              </tr>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

  const text = `
Hello ${adminName},

You've been invited to join ${organizationName} as an Organization Admin.

Accept your invitation and create your password using the link below:

${invitationUrl}

This invitation expires in ${expiresInHours} hours.

If you weren't expecting this invitation, you can safely ignore this email.

Best regards,
Timesheet Management Team
  `.trim();

  return {
    subject,
    html,
    text,
  };
};
