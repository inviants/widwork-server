import pino from "pino";
import { env } from "./env.js";
export const logger = pino({
    level: env.NODE_ENV === "production" ? "info" : "debug",
    redact: {
        paths: [
            "password",
            "passwordHash",
            "code",
            "codeHash",
            "token",
            "refreshToken",
            "authorization",
            "cookie",
            "req.headers.authorization",
            "req.headers.cookie",
            "res.headers.set-cookie",
        ],
        censor: "[REDACTED]",
    },
    timestamp: pino.stdTimeFunctions.isoTime,
});
//# sourceMappingURL=logger.js.map