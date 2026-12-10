import { getUserProfile, updatePersonalProfile, updateBankDetails, updateUPIDetails, } from "./userprofile.service.js";
import { personalProfileSchema, bankDetailsSchema, upiDetailsSchema, } from "./userprofile.validation.js";
// GET USER PROFILE
export const getProfile = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const profile = await getUserProfile(userId);
        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            data: profile,
        });
    }
    catch (error) {
        return next(error);
    }
};
// UPDATE PERSONAL PROFILE
export const updatePersonal = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const validation = personalProfileSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid personal profile data",
                errors: validation.error.flatten(),
            });
        }
        const profile = await updatePersonalProfile(userId, validation.data);
        return res.status(200).json({
            success: true,
            message: "Personal information updated successfully",
            data: profile,
        });
    }
    catch (error) {
        return next(error);
    }
};
// UPDATE BANK DETAILS
export const updateBank = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const validation = bankDetailsSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid bank details",
                errors: validation.error.flatten(),
            });
        }
        const profile = await updateBankDetails(userId, validation.data);
        return res.status(200).json({
            success: true,
            message: "Bank details updated successfully",
            data: profile,
        });
    }
    catch (error) {
        return next(error);
    }
};
// UPDATE UPI DETAILS
export const updateUPI = async (req, res, next) => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const validation = upiDetailsSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid UPI details",
                errors: validation.error.flatten(),
            });
        }
        const profile = await updateUPIDetails(userId, validation.data);
        return res.status(200).json({
            success: true,
            message: "UPI details updated successfully",
            data: profile,
        });
    }
    catch (error) {
        return next(error);
    }
};
//# sourceMappingURL=userprofile.controller.js.map