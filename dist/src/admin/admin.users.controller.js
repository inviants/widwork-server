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
        return next(error);
    }
};
//# sourceMappingURL=admin.users.controller.js.map