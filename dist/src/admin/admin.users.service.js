import { prisma } from "../config/database.js";
export const getAllUsersService = async () => {
    try {
        // Fetch all registered users
        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                role: true,
                createdAt: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        if (users.length === 0) {
            return [];
        }
        // Fetch associated user profiles
        const profiles = await prisma.userProfile.findMany({
            where: {
                userId: {
                    in: users.map((user) => user.id),
                },
            },
            select: {
                userId: true,
                // Personal Information
                fullName: true,
                phone: true,
                city: true,
                // Professional Information
                serviceCategory: true,
                experience: true,
                // Bank Information
                accountHolderName: true,
                bankName: true,
                accountNumber: true,
                ifscCode: true,
                branchName: true,
                accountType: true,
                // Payment Information
                upiId: true,
                preferredPayment: true,
                // Verification Information
                verificationStatus: true,
                isProfileComplete: true,
                adminNote: true,
                verifiedAt: true,
            },
        });
        // Create profile lookup map
        const profileMap = new Map(profiles.map((profile) => [profile.userId, profile]));
        // Combine users and profiles
        const formattedUsers = users.map((user) => ({
            ...user,
            profile: profileMap.get(user.id) ?? null,
        }));
        return formattedUsers;
    }
    catch (error) {
        console.error("ADMIN USERS SERVICE ERROR:", error);
        throw error;
    }
};
//# sourceMappingURL=admin.users.service.js.map