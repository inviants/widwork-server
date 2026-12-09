import fs from "node:fs/promises";
import path from "node:path";
import { prisma } from "../config/database.js";
import { AppError } from "../middlewares/app-error.js";
// ==========================================
// CLEANUP UPLOADED FILES
// ==========================================
async function cleanupFiles(files) {
    await Promise.all(files.map(async (file) => {
        try {
            await fs.unlink(file.path);
        }
        catch (error) {
            console.error("File cleanup failed:", error);
        }
    }));
}
// ==========================================
// CREATE LEAD
// ==========================================
export async function createLead(req, res, next) {
    const uploadedFiles = req.files;
    const documents = uploadedFiles?.serviceFiles || [];
    const voiceNotes = uploadedFiles?.voiceNote || [];
    const allFiles = [...documents, ...voiceNotes];
    try {
        // Authenticated user
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError("Authentication required.", 401);
        }
        // Form data
        const { customerName, mobile, alternateMobile, email, whatsapp, businessName, category, service, budget, description, state, city, address, pincode, source, interest, closingDate, notes, consent, } = req.body;
        // Create lead and attachments in one transaction
        const lead = await prisma.$transaction(async (tx) => {
            return tx.lead.create({
                data: {
                    userId,
                    customerName: customerName.trim(),
                    mobile: mobile.trim(),
                    alternateMobile: alternateMobile?.trim() || null,
                    email: email?.trim() || null,
                    whatsapp: whatsapp?.trim() || null,
                    businessName: businessName?.trim() || null,
                    category: category.trim(),
                    service: service.trim(),
                    budget: budget?.trim() || null,
                    description: description?.trim() || null,
                    state: state.trim(),
                    city: city.trim(),
                    address: address?.trim() || null,
                    pincode: pincode?.trim() || null,
                    source: source?.trim() || "Other",
                    interest: interest || "Warm",
                    closingDate: closingDate
                        ? new Date(`${closingDate}T00:00:00.000Z`)
                        : null,
                    notes: notes?.trim() || null,
                    consent: consent === "true",
                    attachments: {
                        create: [
                            ...documents.map((file) => ({
                                fileName: file.originalname,
                                filePath: path
                                    .relative(process.cwd(), file.path)
                                    .split(path.sep)
                                    .join("/"),
                                mimeType: file.mimetype,
                                fileSize: file.size,
                                fileCategory: "DOCUMENT",
                            })),
                            ...voiceNotes.map((file) => ({
                                fileName: file.originalname,
                                filePath: path
                                    .relative(process.cwd(), file.path)
                                    .split(path.sep)
                                    .join("/"),
                                mimeType: file.mimetype,
                                fileSize: file.size,
                                fileCategory: "VOICE_NOTE",
                            })),
                        ],
                    },
                },
                include: {
                    attachments: true,
                },
            });
        });
        res.status(201).json({
            success: true,
            message: "Lead submitted successfully!",
            data: {
                lead,
            },
        });
    }
    catch (error) {
        // If database save fails, delete uploaded files
        await cleanupFiles(allFiles);
        next(error);
    }
}
// ==========================================
// GET USER LEADS
// ==========================================
export async function getMyLeads(req, res, next) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            throw new AppError("Authentication required.", 401);
        }
        const leads = await prisma.lead.findMany({
            where: {
                userId,
            },
            include: {
                attachments: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        res.status(200).json({
            success: true,
            message: "Your leads fetched successfully.",
            data: {
                leads,
                total: leads.length,
            },
        });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=leadpost.controller.js.map