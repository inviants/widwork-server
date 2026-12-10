import { z } from "zod";
// ==========================================
// PERSONAL PROFILE VALIDATION
// ==========================================
export const personalProfileSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(100, "Name is too long")
        .optional(),
    phone: z
        .string()
        .trim()
        .transform((value) => value.replace(/[\s+-]/g, ""))
        .pipe(z.string().regex(/^[0-9]{10}$/, "Phone number must contain exactly 10 digits"))
        .optional(),
    city: z
        .string()
        .trim()
        .max(100, "City name is too long")
        .optional(),
    serviceCategory: z
        .string()
        .trim()
        .max(100, "Service category is too long")
        .optional(),
    experience: z
        .string()
        .trim()
        .max(100, "Experience is too long")
        .optional(),
});
// ==========================================
// BANK DETAILS VALIDATION
// ==========================================
export const bankDetailsSchema = z.object({
    accountHolderName: z
        .string()
        .trim()
        .min(2, "Account holder name is required")
        .max(100)
        .optional(),
    bankName: z
        .string()
        .trim()
        .max(100)
        .optional(),
    accountNumber: z.preprocess((value) => {
        if (typeof value !== "string")
            return value;
        const cleaned = value.replace(/[\s-]/g, "");
        return cleaned || undefined;
    }, z
        .string()
        .regex(/^[0-9]{9,18}$/, "Account number must contain 9 to 18 digits")
        .optional()),
    ifscCode: z.preprocess((value) => {
        if (typeof value !== "string")
            return value;
        const cleaned = value.replace(/\s/g, "").toUpperCase();
        return cleaned || undefined;
    }, z
        .string()
        .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Please enter a valid 11-character IFSC code")
        .optional()),
    branchName: z
        .string()
        .trim()
        .max(150)
        .optional(),
    accountType: z
        .enum(["SAVINGS", "CURRENT"])
        .optional(),
});
// ==========================================
// UPI DETAILS VALIDATION
// ==========================================
export const upiDetailsSchema = z.object({
    upiId: z
        .string()
        .trim()
        .regex(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/, "Please enter a valid UPI ID")
        .optional(),
    preferredPayment: z
        .enum(["BANK_TRANSFER", "UPI"])
        .optional(),
});
//# sourceMappingURL=userprofile.validation.js.map