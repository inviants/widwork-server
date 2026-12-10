import { getAllUsersService } from "./admin.users.service.js";
export const getAllUsers = async (_req, res, next) => {
    try {
        const users = await getAllUsersService();
        return res.status(200).json({
            success: true,
            message: "Users fetched successfully",
            data: {
                users,
                total: users.length,
            },
        });
    }
    catch (error) {
        console.error("\n========== ADMIN USERS API ERROR ==========");
        if (error instanceof Error) {
            console.error("Error Name:", error.name);
            console.error("Error Message:", error.message);
            console.error("Error Stack:", error.stack);
        }
        else {
            console.error("Unknown Error:", error);
        }
        // Prisma-specific error details
        if (typeof error === "object" &&
            error !== null &&
            "code" in error) {
            console.error("Prisma Error Code:", error.code);
        }
        console.error("============================================\n");
        return next(error);
    }
};
//# sourceMappingURL=admin.users.controller.js.map