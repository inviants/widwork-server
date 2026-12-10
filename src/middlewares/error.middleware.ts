
import type {
  ErrorRequestHandler,
  RequestHandler,
} from "express";

import { ZodError } from "zod";

import { AppError } from "./app-error.js";
import { logger } from "../config/logger.js";
import { env } from "../config/env.js";

// 404 HANDLER
export const notFoundHandler: RequestHandler = (
  req,
  _res,
  next
) => {
  next(
    new AppError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      404
    )
  );
};

// GLOBAL ERROR HANDLER
export const errorHandler: ErrorRequestHandler = (
  error,
  req,
  res,
  _next
) => {
  let statusCode = 500;
  let message = "Internal server error";
  let validationErrors: unknown;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";

    validationErrors = error.flatten();
  }

  logger.error(
    {
      error,
      method: req.method,
      path: req.originalUrl,
      statusCode,
    },
    "Request failed"
  );

  return res.status(statusCode).json({
    success: false,
    message,
    ...(validationErrors ? { errors: validationErrors } : {}),
    ...(env.NODE_ENV === "development" && error instanceof Error
      ? { stack: error.stack }
      : {}),
  });
};
