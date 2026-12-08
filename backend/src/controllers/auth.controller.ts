import type { Request, Response } from "express";
import { loginUser, registerUser } from "../services/auth.service.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import type { LoginInput, RegisterInput } from "../validators/auth.validator.js";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await registerUser(req.body as RegisterInput);
  return sendSuccess(res, 201, "Account registered successfully", result);
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await loginUser(req.body as LoginInput);
  return sendSuccess(res, 200, "Logged in successfully", result);
});

export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  return sendSuccess(res, 200, "Current user fetched", { user: req.user?.toSafeJSON() });
});
