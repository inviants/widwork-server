import "dotenv/config";
import { sendEmail } from "../services/email.service.js";
async function testEmail() {
    try {
        await sendEmail({
            to: process.env.SMTP_USER,
            subject: "Widwork SMTP Test",
            html: `
        <div style="font-family: Arial; padding: 20px;">
          <h2>Widwork Email Service</h2>
          <p>Congratulations!</p>
          <p>Your SMTP configuration is working successfully.</p>
          <p>Widwork backend can now send emails.</p>
        </div>
      `,
        });
        console.log("✅ Test email sent successfully!");
    }
    catch (error) {
        console.error("❌ Email test failed:", error);
        process.exitCode = 1;
    }
}
await testEmail();
//# sourceMappingURL=test-email.js.map