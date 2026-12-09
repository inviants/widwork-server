import type { Request, Response, NextFunction } from "express";

import {
  registerUser,
  verifyEmailOtp,
  loginUser,
  refreshUserSession,
  logoutUser,
  forgotPassword,
  resetPassword,
} from "./auth.service.js";

import {
  registerSchema,
  verifyOtpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./auth.validation.js";

import { AppError } from "../../middlewares/app-error.js";
import { env } from "../../config/env.js";

// ============================================
// COOKIE CONFIGURATION
// ============================================

const isProduction = env.NODE_ENV === "production";

const accessCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as const,
  path: "/",
  maxAge: 15 * 60 * 1000,
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as const,
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// ============================================
// REGISTER
// ============================================

export async function registerController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0]?.message ?? "Invalid registration data",
        400
      );
    }

    const result = await registerUser(validation.data);

    res.status(202).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// VERIFY EMAIL OTP
// ============================================

export async function verifyOtpController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const validation = verifyOtpSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0]?.message ?? "Invalid OTP data",
        400
      );
    }

    const result = await verifyEmailOtp(
      validation.data.email,
      validation.data.otp
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// LOGIN
// ============================================

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0]?.message ?? "Invalid login data",
        400
      );
    }

    const result = await loginUser(
      validation.data,
      req.ip ?? null,
      req.get("user-agent") ?? null
    );

    res.cookie(
      "widwork_access",
      result.accessToken,
      accessCookieOptions
    );

    res.cookie(
      "widwork_refresh",
      result.refreshToken,
      refreshCookieOptions
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// REFRESH TOKEN
// ============================================

export async function refreshTokenController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const refreshToken = req.cookies?.widwork_refresh;

    if (!refreshToken) {
      throw new AppError("Refresh token missing", 401);
    }

    const result = await refreshUserSession(
      refreshToken,
      req.ip ?? null,
      req.get("user-agent") ?? null
    );

    res.cookie(
      "widwork_access",
      result.accessToken,
      accessCookieOptions
    );

    res.cookie(
      "widwork_refresh",
      result.refreshToken,
      refreshCookieOptions
    );

    res.status(200).json({
      success: true,
      message: "Session refreshed successfully",
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// LOGOUT
// ============================================

export async function logoutController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError("Authentication required", 401);
    }

    await logoutUser(
      req.user.id,
      req.user.sessionId
    );

    // Clear access token cookie
    res.clearCookie("widwork_access", {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
    });

    // Clear refresh token cookie
    res.clearCookie("widwork_refresh", {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/api/v1/auth",
    });

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// FORGOT PASSWORD
// ============================================

export async function forgotPasswordController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const validation = forgotPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0]?.message ?? "Invalid email",
        400
      );
    }

    const result = await forgotPassword(
      validation.data.email
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
}

// ============================================
// RESET PASSWORD
// ============================================

export async function resetPasswordController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const validation = resetPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0]?.message ?? "Invalid password reset data",
        400
      );
    }

    const result = await resetPassword(
      validation.data
    );

    // Clear any existing authentication cookies.
    res.clearCookie("widwork_access", {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/",
    });

    res.clearCookie("widwork_refresh", {
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax",
      path: "/api/v1/auth",
    });

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
}