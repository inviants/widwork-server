import { Router } from "express";
import { authenticate, requireAdmin, } from "../middlewares/auth.middleware.js";
import { getAllLeads, getLeadById, updateLeadStatus, } from "./admin.leads.controller.js";
import { getAllUsers } from "./admin.users.controller.js";
const router = Router();
// ==========================================
// ADMIN AUTHENTICATION
// ==========================================
router.use(authenticate);
router.use(requireAdmin);
// ==========================================
// USER MANAGEMENT ROUTES
// ==========================================
// Get all registered users
router.get("/users", getAllUsers);
// ==========================================
// LEAD MANAGEMENT ROUTES
// ==========================================
// Get all leads
router.get("/leads", getAllLeads);
// Get single lead details
router.get("/leads/:id", getLeadById);
// Update lead status
router.patch("/leads/:id/status", updateLeadStatus);
export default router;
//# sourceMappingURL=admin.routes.js.map