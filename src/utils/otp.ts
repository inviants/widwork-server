import {
  createHmac,
  randomInt,
  timingSafeEqual,
} from "node:crypto";

import { env } from "../config/env.js";

// Generate cryptographically secure 6-digit OTP
export function generateOtp(): string {
  return randomInt(0, 1_000_000)
    .toString()
    .padStart(6, "0");
}

// Generate HMAC hash of OTP
export function hashOtp(
  email: string,
  otp: string,
  purpose: string
): string {
  return createHmac("sha256", env.OTP_SECRET)
    .update(`${email.toLowerCase()}:${purpose}:${otp}`)
    .digest("hex");
}

// Verify OTP
export function verifyOtp(
  email: string,
  otp: string,
  purpose: string,
  storedHash: string
): boolean {
  const calculatedHash = hashOtp(email, otp, purpose);

  const calculatedBuffer = Buffer.from(calculatedHash, "hex");
  const storedBuffer = Buffer.from(storedHash, "hex");

  if (calculatedBuffer.length !== storedBuffer.length) {
    return false;
  }

  return timingSafeEqual(calculatedBuffer, storedBuffer);
}