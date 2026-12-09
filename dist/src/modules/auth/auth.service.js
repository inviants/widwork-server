import { randomBytes, createHash } from "node:crypto";
import { SignJWT } from "jose";
import { prisma } from "../../config/database.js";
import { env } from "../../config/env.js";
import { hashPassword, verifyPassword } from "../../utils/password.js";
import { generateOtp, hashOtp, verifyOtp } from "../../utils/otp.js";
import { verificationEmailTemplate } from "../../services/email-templates.js";
import { sendEmail } from "../../services/email.service.js";
import { AppError } from "../../middlewares/app-error.js";
// ============================================
// CONFIGURATION
// ============================================
const OTP_EXPIRY_MINUTES = 5;
const MAX_OTP_ATTEMPTS = 5;
const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_DAYS = 7;
const REGISTRATION_MESSAGE = "If registration is possible, an email verification OTP has been sent.";
// ============================================
// TOKEN UTILITIES
// ============================================
function hashRefreshToken(token) {
    return createHash("sha256")
        .update(token)
        .digest("hex");
}
async function createAccessToken(userId, sessionId, email, role) {
    const secret = new TextEncoder().encode(env.SESSION_SECRET);
    return new SignJWT({
        email,
        role,
        sid: sessionId,
    })
        .setProtectedHeader({
        alg: "HS256",
    })
        .setSubject(userId)
        .setIssuedAt()
        .setExpirationTime(ACCESS_TOKEN_EXPIRY)
        .setIssuer("widwork-api")
        .setAudience("widwork-client")
        .sign(secret);
}
// ============================================
// USER REGISTRATION
// ============================================
export async function registerUser(input) {
    const email = input.email.toLowerCase().trim();
    const existingUser = await prisma.user.findUnique({
        where: { email },
    });
    if (existingUser?.isEmailVerified) {
        return { message: REGISTRATION_MESSAGE };
    }
    const otp = generateOtp();
    const codeHash = hashOtp(email, otp, "EMAIL_VERIFICATION");
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    if (existingUser) {
        await prisma.$transaction([
            prisma.otpVerification.deleteMany({
                where: {
                    email,
                    purpose: "EMAIL_VERIFICATION",
                    consumedAt: null,
                },
            }),
            prisma.otpVerification.create({
                data: {
                    email,
                    codeHash,
                    purpose: "EMAIL_VERIFICATION",
                    expiresAt,
                },
            }),
        ]);
    }
    else {
        const passwordHash = await hashPassword(input.password);
        await prisma.$transaction(async (tx) => {
            await tx.user.create({
                data: {
                    firstName: input.firstName,
                    lastName: input.lastName ?? null,
                    email,
                    passwordHash,
                    role: "USER",
                    isEmailVerified: false,
                },
            });
            await tx.otpVerification.create({
                data: {
                    email,
                    codeHash,
                    purpose: "EMAIL_VERIFICATION",
                    expiresAt,
                },
            });
        });
    }
    try {
        await sendEmail({
            to: email,
            subject: "Verify your Widwork account",
            html: verificationEmailTemplate(existingUser?.firstName ?? input.firstName, otp),
        });
    }
    catch {
        throw new AppError("Unable to send verification email. Please try again.", 503);
    }
    return {
        message: REGISTRATION_MESSAGE,
    };
}
// ============================================
// EMAIL OTP VERIFICATION
// ============================================
export async function verifyEmailOtp(emailInput, otp) {
    const email = emailInput.toLowerCase().trim();
    const otpRecord = await prisma.otpVerification.findFirst({
        where: {
            email,
            purpose: "EMAIL_VERIFICATION",
            consumedAt: null,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    if (!otpRecord) {
        throw new AppError("Invalid or expired OTP", 400);
    }
    const now = new Date();
    if (otpRecord.expiresAt <= now ||
        otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
        await prisma.otpVerification.updateMany({
            where: {
                id: otpRecord.id,
                consumedAt: null,
            },
            data: {
                consumedAt: now,
            },
        });
        throw new AppError("Invalid or expired OTP", 400);
    }
    const isValid = verifyOtp(email, otp, "EMAIL_VERIFICATION", otpRecord.codeHash);
    if (!isValid) {
        await prisma.otpVerification.updateMany({
            where: {
                id: otpRecord.id,
                consumedAt: null,
                attempts: otpRecord.attempts,
            },
            data: {
                attempts: {
                    increment: 1,
                },
                ...(otpRecord.attempts >= MAX_OTP_ATTEMPTS - 1
                    ? { consumedAt: now }
                    : {}),
            },
        });
        throw new AppError("Invalid or expired OTP", 400);
    }
    await prisma.$transaction(async (tx) => {
        const consumed = await tx.otpVerification.updateMany({
            where: {
                id: otpRecord.id,
                consumedAt: null,
                expiresAt: {
                    gt: now,
                },
                attempts: {
                    lt: MAX_OTP_ATTEMPTS,
                },
            },
            data: {
                consumedAt: now,
            },
        });
        if (consumed.count !== 1) {
            throw new AppError("Invalid or expired OTP", 400);
        }
        const updatedUser = await tx.user.updateMany({
            where: {
                email,
                isEmailVerified: false,
            },
            data: {
                isEmailVerified: true,
            },
        });
        if (updatedUser.count !== 1) {
            throw new AppError("Unable to verify account", 400);
        }
    });
    return {
        message: "Email verified successfully. Your account is now active.",
    };
}
// ============================================
// USER LOGIN
// ============================================
export async function loginUser(input, ipAddress, userAgent) {
    const email = input.email.toLowerCase().trim();
    const user = await prisma.user.findUnique({
        where: { email },
    });
    if (!user) {
        throw new AppError("Invalid email or password", 401);
    }
    const passwordValid = await verifyPassword(input.password, user.passwordHash);
    if (!passwordValid) {
        throw new AppError("Invalid email or password", 401);
    }
    if (!user.isEmailVerified) {
        throw new AppError("Please verify your email before logging in", 403);
    }
    if (user.status !== "ACTIVE") {
        throw new AppError("Your account is currently unavailable", 403);
    }
    // Generate refresh token.
    const refreshToken = randomBytes(48).toString("hex");
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
    // Create database session.
    const session = await prisma.session.create({
        data: {
            userId: user.id,
            refreshTokenHash,
            expiresAt,
            ipAddress,
            userAgent,
        },
    });
    // Generate access token containing session ID.
    const accessToken = await createAccessToken(user.id, session.id, user.email, user.role);
    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role,
        },
    };
}
// ============================================
// REFRESH TOKEN ROTATION
// ============================================
export async function refreshUserSession(refreshToken, ipAddress, userAgent) {
    // A 48-byte token encoded as hexadecimal has 96 characters.
    if (typeof refreshToken !== "string" ||
        !/^[a-f0-9]{96}$/i.test(refreshToken)) {
        throw new AppError("Invalid or expired session", 401);
    }
    const tokenHash = hashRefreshToken(refreshToken);
    const now = new Date();
    const session = await prisma.session.findUnique({
        where: {
            refreshTokenHash: tokenHash,
        },
        include: {
            user: true,
        },
    });
    if (!session ||
        session.revokedAt !== null ||
        session.expiresAt <= now ||
        session.user.status !== "ACTIVE" ||
        !session.user.isEmailVerified) {
        throw new AppError("Invalid or expired session", 401);
    }
    // Generate a new refresh token.
    const newRefreshToken = randomBytes(48).toString("hex");
    const newRefreshTokenHash = hashRefreshToken(newRefreshToken);
    const newExpiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
    // Generate new access token for the existing session.
    const accessToken = await createAccessToken(session.user.id, session.id, session.user.email, session.user.role);
    // Atomically replace old refresh token hash.
    // Only one concurrent refresh request can succeed.
    const rotated = await prisma.session.updateMany({
        where: {
            id: session.id,
            refreshTokenHash: tokenHash,
            revokedAt: null,
            expiresAt: {
                gt: now,
            },
        },
        data: {
            refreshTokenHash: newRefreshTokenHash,
            expiresAt: newExpiresAt,
            ipAddress,
            userAgent,
        },
    });
    if (rotated.count !== 1) {
        throw new AppError("Invalid or expired session", 401);
    }
    return {
        accessToken,
        refreshToken: newRefreshToken,
    };
}
//////////////////////// logout user session
export async function logoutUser(userId, sessionId) {
    await prisma.session.updateMany({
        where: {
            id: sessionId,
            userId,
            revokedAt: null,
        },
        data: {
            revokedAt: new Date(),
        },
    });
}
// ============================================
// FORGOT PASSWORD
// ============================================
export async function forgotPassword(emailInput) {
    const email = emailInput.toLowerCase().trim();
    const genericMessage = "If an account exists with this email, a password reset OTP has been sent.";
    const user = await prisma.user.findUnique({
        where: { email },
    });
    // Do not reveal whether an account exists.
    if (!user || !user.isEmailVerified || user.status !== "ACTIVE") {
        return { message: genericMessage };
    }
    const otp = generateOtp();
    const codeHash = hashOtp(email, otp, "PASSWORD_RESET");
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    await prisma.$transaction(async (tx) => {
        await tx.otpVerification.deleteMany({
            where: {
                email,
                purpose: "PASSWORD_RESET",
                consumedAt: null,
            },
        });
        await tx.otpVerification.create({
            data: {
                email,
                codeHash,
                purpose: "PASSWORD_RESET",
                expiresAt,
            },
        });
    });
    try {
        const safeName = user.firstName.replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        })[char]);
        await sendEmail({
            to: email,
            subject: "Widwork Password Reset OTP",
            html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
          <h2>Password Reset Request</h2>
          <p>Hello ${safeName},</p>
          <p>Use the following OTP to reset your Widwork password:</p>
          <h1 style="letter-spacing:8px">${otp}</h1>
          <p>This OTP expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
          <p>If you did not request this, please ignore this email.</p>
        </div>
      `,
        });
    }
    catch {
        // Do not reveal account existence through the API response.
        return { message: genericMessage };
    }
    return { message: genericMessage };
}
// ============================================
// RESET PASSWORD
// ============================================
export async function resetPassword(input) {
    const email = input.email.toLowerCase().trim();
    const now = new Date();
    const otpRecord = await prisma.otpVerification.findFirst({
        where: {
            email,
            purpose: "PASSWORD_RESET",
            consumedAt: null,
        },
        orderBy: {
            createdAt: "desc",
        },
    });
    if (!otpRecord ||
        otpRecord.expiresAt <= now ||
        otpRecord.attempts >= MAX_OTP_ATTEMPTS) {
        throw new AppError("Invalid or expired OTP", 400);
    }
    const isValid = verifyOtp(email, input.otp, "PASSWORD_RESET", otpRecord.codeHash);
    if (!isValid) {
        await prisma.otpVerification.updateMany({
            where: {
                id: otpRecord.id,
                consumedAt: null,
                attempts: otpRecord.attempts,
            },
            data: {
                attempts: {
                    increment: 1,
                },
                ...(otpRecord.attempts >= MAX_OTP_ATTEMPTS - 1
                    ? { consumedAt: now }
                    : {}),
            },
        });
        throw new AppError("Invalid or expired OTP", 400);
    }
    const passwordHash = await hashPassword(input.newPassword);
    await prisma.$transaction(async (tx) => {
        const consumed = await tx.otpVerification.updateMany({
            where: {
                id: otpRecord.id,
                consumedAt: null,
                expiresAt: {
                    gt: now,
                },
                attempts: {
                    lt: MAX_OTP_ATTEMPTS,
                },
            },
            data: {
                consumedAt: now,
            },
        });
        if (consumed.count !== 1) {
            throw new AppError("Invalid or expired OTP", 400);
        }
        const updatedUser = await tx.user.updateMany({
            where: {
                email,
                isEmailVerified: true,
                status: "ACTIVE",
            },
            data: {
                passwordHash,
            },
        });
        if (updatedUser.count !== 1) {
            throw new AppError("Unable to reset password", 400);
        }
        // Revoke all existing sessions after password reset.
        await tx.session.updateMany({
            where: {
                user: {
                    email,
                },
                revokedAt: null,
            },
            data: {
                revokedAt: now,
            },
        });
    });
    return {
        message: "Password reset successfully. Please login again.",
    };
}
//# sourceMappingURL=auth.service.js.map