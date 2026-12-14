import "dotenv/config";
import { z } from "zod";
const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),
    PORT: z.coerce.number().int().positive().default(5000),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
    REDIS_URL: z.string().default("redis://localhost:6379"),
    FRONTEND_URL: z.string().url().default("http://localhost:5173"),
    SMTP_HOST: z.string().default("smtp.hostinger.com"),
    SMTP_PORT: z.coerce.number().default(465),
    SMTP_USER: z.string().email().default(""),
    SMTP_PASSWORD: z.string().default(""),
    SMTP_FROM: z.string().email().optional(),
    OTP_SECRET: z.string().min(64, "OTP_SECRET must be at least 32 bytes"),
    SESSION_SECRET: z.string().default(""),
});
const parsedEnv = envSchema.safeParse(process.env);
if (!parsedEnv.success) {
    console.error("Invalid environment configuration:");
    console.error(parsedEnv.error.flatten().fieldErrors);
    process.exit(1);
}
export const env = parsedEnv.data;
//# sourceMappingURL=env.js.map