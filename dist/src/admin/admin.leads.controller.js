import { prisma } from "../config/database.js";
import { AppError } from "../utils/AppError.js";
// ============================================
// ALLOWED LEAD STATUSES
// ============================================
const LEAD_STATUSES = [
    "PENDING",
    "UNDER_REVIEW",
    "ACCEPTED",
    "REJECTED",
    "ASSIGNED",
    "COMPLETED",
];
// ============================================
// GET ALL LEADS
// GET /api/v1/admin/leads
// ============================================
export const getAllLeads = async (req, res, next) => {
    try {
        // Pagination
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
        const skip = (page - 1) * limit;
        // Status filter
        const status = req.query.status
            ? String(req.query.status).toUpperCase()
            : undefined;
        if (status &&
            !LEAD_STATUSES.includes(status)) {
            throw new AppError("Invalid lead status", 400);
        }
        // IMPORTANT: Empty object instead of undefined
        const where = status
            ? { status: status }
            : {};
        // Fetch leads and total count
        const [leads, total] = await Promise.all([
            prisma.lead.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    createdAt: "desc",
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                            phone: true,
                        },
                    },
                    attachments: true,
                },
            }),
            prisma.lead.count({
                where,
            }),
        ]);
        return res.status(200).json({
            success: true,
            message: "Leads fetched successfully",
            data: {
                leads,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            },
        });
    }
    catch (error) {
        return next(error);
    }
};
// ============================================
// GET SINGLE LEAD
// GET /api/v1/admin/leads/:id
// ============================================
export const getLeadById = async (req, res, next) => {
    try {
        const id = String(req.params.id ?? "").trim();
        if (!id) {
            throw new AppError("Lead ID is required", 400);
        }
        const lead = await prisma.lead.findUnique({
            where: {
                id,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                    },
                },
                attachments: true,
            },
        });
        if (!lead) {
            throw new AppError("Lead not found", 404);
        }
        return res.status(200).json({
            success: true,
            message: "Lead fetched successfully",
            data: lead,
        });
    }
    catch (error) {
        return next(error);
    }
};
// ============================================
// UPDATE LEAD STATUS
// PATCH /api/v1/admin/leads/:id/status
// ============================================
export const updateLeadStatus = async (req, res, next) => {
    try {
        const id = String(req.params.id ?? "").trim();
        const { status, adminNote, rejectionReason } = req.body;
        // Validate ID
        if (!id) {
            throw new AppError("Lead ID is required", 400);
        }
        // Validate status
        if (typeof status !== "string" ||
            !LEAD_STATUSES.includes(status)) {
            throw new AppError("Invalid lead status", 400);
        }
        // Validate rejection reason
        if (status === "REJECTED" &&
            (typeof rejectionReason !== "string" ||
                !rejectionReason.trim())) {
            throw new AppError("Rejection reason is required", 400);
        }
        // Validate optional admin note
        if (adminNote !== undefined &&
            adminNote !== null &&
            typeof adminNote !== "string") {
            throw new AppError("Invalid admin note", 400);
        }
        // Check whether lead exists
        const existingLead = await prisma.lead.findUnique({
            where: {
                id,
            },
            select: {
                id: true,
            },
        });
        if (!existingLead) {
            throw new AppError("Lead not found", 404);
        }
        // Update lead
        const updatedLead = await prisma.lead.update({
            where: {
                id,
            },
            data: {
                status: status,
                adminNote: typeof adminNote === "string" && adminNote.trim()
                    ? adminNote.trim()
                    : null,
                rejectionReason: status === "REJECTED"
                    ? rejectionReason.trim()
                    : null,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                    },
                },
                attachments: true,
            },
        });
        return res.status(200).json({
            success: true,
            message: "Lead status updated successfully",
            data: updatedLead,
        });
    }
    catch (error) {
        return next(error);
    }
};
//# sourceMappingURL=admin.leads.controller.js.map