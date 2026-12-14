import nodemailer from "nodemailer";

import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,

  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASSWORD,
  },

  pool: true,
  maxConnections: 5,
  maxMessages: 100,
});

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailOptions): Promise<void> {
  if (
    !env.SMTP_HOST ||
    !env.SMTP_USER ||
    !env.SMTP_PASSWORD
  ) {
    throw new Error("SMTP configuration is incomplete");
  }

  try {
    await transporter.sendMail({
      from: {
        name: "Widwork",
        address: env.SMTP_FROM || env.SMTP_USER,
      },
      to,
      subject,
      html,
    });

    logger.info(
      { recipient: to },
      "Email sent successfully"
    );
  } catch (error) {
    logger.error(
      { error, recipient: to },
      "Email delivery failed"
    );

    throw new Error("Unable to send email");
  }
}