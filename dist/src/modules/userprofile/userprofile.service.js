import { prisma } from "../../config/database.js";
// ==========================================
// REMOVE UNDEFINED VALUES
// ==========================================
const removeUndefined = (data) => {
    return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
};
// ==========================================
// GET OR CREATE USER PROFILE
// ==========================================
export const getOrCreateUserProfile = async (userId) => {
    return prisma.userProfile.upsert({
        where: {
            userId,
        },
        update: {},
        create: {
            userId,
        },
    });
};
// ==========================================
// GET USER PROFILE
// ==========================================
export const getUserProfile = async (userId) => {
    return getOrCreateUserProfile(userId);
};
// ==========================================
// UPDATE PERSONAL INFORMATION
// ==========================================
export const updatePersonalProfile = async (userId, data) => {
    const cleanData = removeUndefined(data);
    return prisma.userProfile.upsert({
        where: {
            userId,
        },
        update: cleanData,
        create: {
            userId,
            ...cleanData,
        },
    });
};
// ==========================================
// UPDATE BANK DETAILS
// ==========================================
export const updateBankDetails = async (userId, data) => {
    const cleanData = removeUndefined(data);
    return prisma.userProfile.upsert({
        where: {
            userId,
        },
        update: cleanData,
        create: {
            userId,
            ...cleanData,
        },
    });
};
// ==========================================
// UPDATE UPI DETAILS
// ==========================================
export const updateUPIDetails = async (userId, data) => {
    const cleanData = removeUndefined(data);
    return prisma.userProfile.upsert({
        where: {
            userId,
        },
        update: cleanData,
        create: {
            userId,
            ...cleanData,
        },
    });
};
//# sourceMappingURL=userprofile.service.js.map