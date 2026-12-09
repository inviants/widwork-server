import { jwtVerify } from "jose";
import { env } from "../config/env.js";
import { prisma } from "../config/database.js";
import { AppError } from "./app-error.js";
// ==========================================
// JWT CONFIGURATION
// ==========================================
const secret = new TextEncoder().encode(env.SESSION_SECRET);
// ==========================================
// AUTHENTICATION MIDDLEWARE
// ==========================================
export async function authenticate(req, _res, next) {
    try {
        const authorization = req.headers.authorization;
        // Get token from HttpOnly cookie or Authorization header
        const token = req.cookies?.widwork_access ||
            (authorization?.startsWith("Bearer ")
                ? authorization.substring(7)
                : undefined);
        if (!token) {
            throw new AppError("Authentication required", 401);
        }
        // Verify JWT
        const { payload } = await jwtVerify(token, secret, {
            issuer: "widwork-api",
            audience: "widwork-client",
            algorithms: ["HS256"],
        });
        const userId = payload.sub;
        const sessionId = payload.sid;
        const email = payload.email;
        if (typeof userId !== "string" ||
            typeof sessionId !== "string" ||
            typeof email !== "string") {
            throw new AppError("Invalid authentication token", 401);
        }
        // Verify active database session and user
        const session = await prisma.session.findFirst({
            where: {
                id: sessionId,
                userId,
                revokedAt: null,
                expiresAt: {
                    gt: new Date(),
                },
                user: {
                    status: "ACTIVE",
                    isEmailVerified: true,
                },
            },
            select: {
                id: true,
                user: {
                    select: {
                        id: true,
                        email: true,
                        role: true,
                    },
                },
            },
        });
        if (!session || session.user.email !== email) {
            throw new AppError("Session expired or invalid", 401);
        }
        // Attach authenticated user to request
        req.user = {
            id: session.user.id,
            email: session.user.email,
            role: session.user.role,
            sessionId: session.id,
        };
        next();
    }
    catch (error) {
        if (error instanceof AppError) {
            next(error);
            return;
        }
        next(new AppError("Invalid or expired access token", 401));
    }
}
export function authorizeRoles(...allowedRoles) {
    return (req, _res, next) => {
        try {
            if (!req.user) {
                throw new AppError("Authentication required", 401);
            }
            if (!allowedRoles.includes(req.user.role)) {
                throw new AppError("You are not authorized to access this resource", 403);
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
}
// ==========================================
// ROLE SHORTCUTS
// ==========================================
export const requireUser = authorizeRoles("USER");
export const requireVendor = authorizeRoles("VENDOR");
export const requireAdmin = authorizeRoles("ADMIN");
//# sourceMappingURL=auth.middleware.js.map