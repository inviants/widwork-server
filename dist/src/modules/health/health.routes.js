import { Router } from "express";
import { prisma } from "../../config/database.js";
const router = Router();
// Server health
router.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        status: "UP",
        service: "Widwork API",
        timestamp: new Date().toISOString(),
    });
});
// Database health
router.get("/database", async (_req, res) => {
    try {
        await prisma.$queryRaw `SELECT 1`;
        res.status(200).json({
            success: true,
            status: "UP",
            database: "PostgreSQL",
            message: "Database connection successful",
        });
    }
    catch {
        res.status(503).json({
            success: false,
            status: "DOWN",
            database: "PostgreSQL",
            message: "Database connection unavailable",
        });
    }
});
export default router;
//# sourceMappingURL=health.routes.js.map