import type { Request, Response, NextFunction } from "express";
import { getAllUsersService } from "./admin.users.service.js";

export const getAllUsers = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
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
  } catch (error) {
    return next(error);
  }
};