export function verificationEmailTemplate(firstName, otp) {
    return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>

  <body style="
    margin: 0;
    padding: 30px;
    background: #f5f6fa;
    font-family: Arial, sans-serif;
  ">

    <div style="
      max-width: 480px;
      margin: auto;
      background: #ffffff;
      padding: 35px;
      border-radius: 12px;
    ">

      <h1 style="color: #172554;">
        Widwork
      </h1>

      <h2>Verify your email</h2>

      <p>Hello ${escapeHtml(firstName)},</p>

      <p>
        Thank you for registering with Widwork.
        Use the OTP below to verify your email address.
      </p>

      <div style="
        background: #f1f5f9;
        padding: 20px;
        text-align: center;
        font-size: 30px;
        font-weight: bold;
        letter-spacing: 8px;
        color: #172554;
        border-radius: 8px;
      ">
        ${otp}
      </div>

      <p>
        This OTP expires in 5 minutes.
      </p>

      <p style="color: #64748b; font-size: 13px;">
        If you did not request this verification,
        you can safely ignore this email.
      </p>

      <hr style="border: 0; border-top: 1px solid #e2e8f0;" />

      <p style="color: #94a3b8; font-size: 12px;">
        © ${new Date().getFullYear()} Widwork. All rights reserved.
      </p>

    </div>

  </body>
  </html>
  `;
}
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return entities[character];
    });
}
//# sourceMappingURL=email-templates.js.map