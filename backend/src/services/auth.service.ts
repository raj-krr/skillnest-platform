import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.model.js";
import type { SafeUser, UserDocument } from "../types/domain.js";
import { ApiError } from "../utils/ApiError.js";
import type { LoginInput, RegisterInput } from "../validators/auth.validator.js";

export interface AuthResult {
  token: string;
  user: SafeUser;
}

function signToken(user: UserDocument): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.JWT_SECRET, options);
}

export async function registerUser({ name, email, password }: RegisterInput): Promise<AuthResult> {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists", {
      code: "EMAIL_ALREADY_EXISTS",
    });
  }

  // Always enforce student role on self-registration to prevent privilege escalation.
  const user = await User.create({ name, email, password, role: "student" });
  const token = signToken(user);

  return {
    token,
    user: user.toSafeJSON(),
  };
}

export async function loginUser({ email, password }: LoginInput): Promise<AuthResult> {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid email or password", {
      code: "INVALID_CREDENTIALS",
    });
  }

  const isValid = await user.comparePassword(password);
  if (!isValid) {
    throw new ApiError(401, "Invalid email or password", {
      code: "INVALID_CREDENTIALS",
    });
  }

  const token = signToken(user);
  return {
    token,
    user: user.toSafeJSON(),
  };
}
