
import { prisma } from "../../config/database.js";

import type {
  UpdatePersonalProfileInput,
  UpdateBankDetailsInput,
  UpdateUPIDetailsInput,
} from "./userprofile.types.js";

// ==========================================
// REMOVE UNDEFINED VALUES
// ==========================================

const removeUndefined = <T extends Record<string, unknown>>(
  data: T
): { [K in keyof T]: Exclude<T[K], undefined> } => {
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  ) as { [K in keyof T]: Exclude<T[K], undefined> };
};

// ==========================================
// GET OR CREATE USER PROFILE
// ==========================================

export const getOrCreateUserProfile = async (userId: string) => {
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

export const getUserProfile = async (userId: string) => {
  return getOrCreateUserProfile(userId);
};

// ==========================================
// UPDATE PERSONAL INFORMATION
// ==========================================

export const updatePersonalProfile = async (
  userId: string,
  data: UpdatePersonalProfileInput
) => {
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

export const updateBankDetails = async (
  userId: string,
  data: UpdateBankDetailsInput
) => {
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

export const updateUPIDetails = async (
  userId: string,
  data: UpdateUPIDetailsInput
) => {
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
