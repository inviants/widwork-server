import { Router } from "express";
import rateLimit from "express-rate-limit";
import { registerController, verifyOtpController, loginController, refreshTokenController, logoutController, forgotPasswordController, resetPasswordController, } from "./auth.controller.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
const router = Router();
// ============================================
// RATE LIMITERS
// ============================================
// Registration
const registrationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many registration attempts. Please try again later.",
    },
});
// Email OTP Verification
const otpVerificationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many OTP verification attempts. Please try again later.",
    },
});
// Login
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again later.",
    },
});
// Refresh Token
const refreshLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many refresh attempts. Please try again later.",
    },
});
// Forgot Password
const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 3,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many password reset requests. Please try again later.",
    },
});
// Reset Password
const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many password reset attempts. Please try again later.",
    },
});
// ============================================
// AUTHENTICATION ROUTES
// ============================================
// Registration
router.post("/register", registrationLimiter, registerController);
// Email Verification
router.post("/verify-email", otpVerificationLimiter, verifyOtpController);
// Login
router.post("/login", loginLimiter, loginController);
// Refresh Access Token
router.post("/refresh", refreshLimiter, refreshTokenController);
// Logout
router.post("/logout", authenticate, logoutController);
// ============================================
// PASSWORD RECOVERY ROUTES
// ============================================
// Request Password Reset OTP
router.post("/forgot-password", forgotPasswordLimiter, forgotPasswordController);
// Verify OTP and Reset Password
router.post("/reset-password", resetPasswordLimiter, resetPasswordController);
export default router;
//# sourceMappingURL=auth.routes.js.map