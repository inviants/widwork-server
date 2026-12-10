import type { z } from "zod";
import type {
  personalProfileSchema,
  bankDetailsSchema,
  upiDetailsSchema,
} from "./userprofile.validation.js";

export type UpdatePersonalProfileInput = z.infer<
  typeof personalProfileSchema
>;

export type UpdateBankDetailsInput = z.infer<
  typeof bankDetailsSchema
>;

export type UpdateUPIDetailsInput = z.infer<
  typeof upiDetailsSchema
>;

export interface UserProfileResponse {
  id: string;
  userId: string;

  fullName: string | null;
  phone: string | null;
  city: string | null;
  serviceCategory: string | null;
  experience: string | null;

  accountHolderName: string | null;
  bankName: string | null;
  ifscCode: string | null;
  branchName: string | null;
  accountType: string | null;

  upiId: string | null;
  preferredPayment: string | null;

  verificationStatus: string;
  isProfileComplete: boolean;

  createdAt: Date;
  updatedAt: Date;
}