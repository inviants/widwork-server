
import express from "express";

import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { pinoHttp } from "pino-http";

import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

import healthRoutes from "./modules/health/health.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";

import leadpostRoutes from "./leadpost/leadpost.routes.js";
import adminRoutes from "./admin/admin.routes.js";
import userProfileRoutes from "./modules/userprofile/userprofile.routes.js";

import {
  notFoundHandler,
  errorHandler,
} from "./middlewares/error.middleware.js";

const app = express();

// Security and hosting configuration
app.disable("x-powered-by");

// Hostinger reverse proxy configuration
app.set("trust proxy", 1);

// Security
app.use(helmet());

// Request logging
app.use(
  pinoHttp({
    logger,
    autoLogging: true,
  })
);

// CORS
const allowedOrigins = [
  "https://widwork.com",
  "https://www.widwork.com",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// Body parsing
app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: false,
    limit: "1mb",
  })
);

// Cookies
app.use(cookieParser());

// Welcome route
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Widwork API",
  });
});

// API routes
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", usersRoutes);
app.use("/api/v1/leadpost", leadpostRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/userprofile", userProfileRoutes);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
