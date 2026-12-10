import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { pinoHttp } from "pino-http";

// ==========================================
// CONFIGURATION
// ==========================================

import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

// ==========================================
// ROUTES
// ==========================================

import healthRoutes from "./modules/health/health.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import usersRoutes from "./modules/users/users.routes.js";

import leadpostRoutes from "./leadpost/leadpost.routes.js";
import adminRoutes from "./admin/admin.routes.js";
import userProfileRoutes from "./modules/userprofile/userprofile.routes.js";

// ==========================================
// ERROR MIDDLEWARE
// ==========================================

import {
  notFoundHandler,
  errorHandler,
} from "./middlewares/error.middleware.js";

// ==========================================
// EXPRESS APP
// ==========================================

const app = express();

app.disable("x-powered-by");

// ==========================================
// SECURITY
// ==========================================

app.use(helmet());

// ==========================================
// REQUEST LOGGING
// ==========================================

app.use(
  pinoHttp({
    logger,
    autoLogging: true,
  })
);

// ==========================================
// CORS CONFIGURATION
// ==========================================

app.use(
  cors({
    origin: env.FRONTEND_URL,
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

// ==========================================
// BODY PARSING
// ==========================================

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

// ==========================================
// COOKIE PARSER
// ==========================================

app.use(cookieParser());

// ==========================================
// WELCOME ROUTE
// ==========================================

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Widwork API",
  });
});

// ==========================================
// HEALTH ROUTES
// ==========================================

app.use(
  "/api/v1/health",
  healthRoutes
);

// ==========================================
// AUTHENTICATION ROUTES
// ==========================================

app.use(
  "/api/v1/auth",
  authRoutes
);

// ==========================================
// USER ROUTES
// ==========================================

app.use(
  "/api/v1/users",
  usersRoutes
);

// ==========================================
// USER LEAD ROUTES
// ==========================================

app.use(
  "/api/v1/leadpost",
  leadpostRoutes
);

// ==========================================
// ADMIN ROUTES
// ==========================================

app.use(
  "/api/v1/admin",
  adminRoutes
);

// ==========================================
// USER PROFILE ROUTES
// ==========================================

app.use(
  "/api/v1/userprofile",
  userProfileRoutes
);

// ==========================================
// 404 NOT FOUND HANDLER
// MUST BE AFTER ALL ROUTES
// ==========================================

app.use(notFoundHandler);

// ==========================================
// GLOBAL ERROR HANDLER
// MUST BE LAST
// ==========================================

app.use(errorHandler);

// ==========================================
// EXPORT APP
// ==========================================

export default app;