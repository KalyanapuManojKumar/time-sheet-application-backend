// ============================================================
// OTP EMAIL TEMPLATE
// ============================================================

interface OtpEmailTemplateInput {
  otp: string;
  expiresIn: number;
}

export const createOtpEmailTemplate = ({
  otp,
  expiresIn,
}: OtpEmailTemplateInput) => {
  const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        </head>

        <body style="
            margin: 0;
            padding: 30px 15px;
            background-color: #f4f6f9;
            font-family: Arial, sans-serif;
        ">

            <div style="
                max-width: 500px;
                margin: auto;
                padding: 30px;
                background-color: #ffffff;
                border-radius: 10px;
            ">

                <h2 style="color: #222222;">
                    Super Admin Login Verification
                </h2>

                <p style="color: #555555;">
                    We received a login request for your
                    Timesheet Management account.
                </p>

                <p style="color: #555555;">
                    Your One-Time Password (OTP) is:
                </p>

                <div style="
                    padding: 18px;
                    margin: 25px 0;
                    text-align: center;
                    background-color: #f1f5f9;
                    border-radius: 8px;
                    font-size: 32px;
                    font-weight: bold;
                    letter-spacing: 8px;
                    color: #1d4ed8;
                ">
                    ${otp}
                </div>

                <p style="color: #555555;">
                    This OTP expires in ${Math.floor(expiresIn / 60)} minutes.
                </p>

                <p style="color: #dc2626;">
                    Never share this OTP with anyone.
                </p>

                <hr style="border: 0; border-top: 1px solid #eeeeee;" />

                <p style="font-size: 12px; color: #888888;">
                    If you did not initiate this login, please ignore
                    this email and secure your account.
                </p>

                <p style="font-size: 13px; color: #555555;">
                    Timesheet Management System
                </p>

            </div>

        </body>
        </html>
    `;

  const text = `
Super Admin Login Verification

Your login verification OTP is: ${otp}

This OTP expires in ${Math.floor(expiresIn / 60)} minutes.

Never share this OTP with anyone.
    `;

  return {
    subject: "Super Admin Login - OTP Verification",
    html,
    text,
  };
};
