import { AppError } from "./app-error.js";
import { logger } from "../config/logger.js";
import { env } from "../config/env.js";
// 404 Handler
export const notFoundHandler = (req, _res, next) => {
    next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};
// Global Error Handler
export const errorHandler = (error, req, res, _next) => {
    const isAppError = error instanceof AppError;
    const statusCode = isAppError
        ? error.statusCode
        : 500;
    const message = isAppError
        ? error.message
        : "Internal server error";
    logger.error({
        error,
        method: req.method,
        path: req.originalUrl,
        statusCode,
    }, "Request failed");
    res.status(statusCode).json({
        success: false,
        message,
        ...(env.NODE_ENV === "development" && error instanceof Error
            ? { stack: error.stack }
            : {}),
    });
};
//# sourceMappingURL=error.middleware.js.map