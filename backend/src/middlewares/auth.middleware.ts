import type { NextFunction, Request, RequestHandler, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.model.js";
import type { UserRole } from "../types/domain.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

interface AuthTokenPayload extends JwtPayload {
  sub: string;
  role: UserRole;
}

/**
 * Verifies Bearer JWT token and attaches sanitized user context to req.user.
 */
export const requireAuth = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication required: missing Bearer token", {
        code: "UNAUTHORIZED",
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new ApiError(401, "Authentication token is empty", {
        code: "UNAUTHORIZED",
      });
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
    const user = await User.findById(decoded.sub).select("-password");
    if (!user) {
      throw new ApiError(401, "Account associated with token no longer exists", {
        code: "UNAUTHORIZED",
      });
    }

    req.user = user;
    next();
  }
);

/**
 * Attaches req.user when a valid Bearer token is present, without failing anonymous visitors.
 */
export const optionalAuth = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      next();
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      next();
      return;
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
      const user = await User.findById(decoded.sub).select("-password");
      if (user) {
        req.user = user;
      }
    } catch {
      // Ignore invalid optional tokens on public endpoints
    }

    next();
  }
);

/**
 * Role-based access control guard.
 */
export function requireRole(...allowedRoles: UserRole[]): RequestHandler {
  return function roleGuard(req: Request, _res: Response, next: NextFunction): void {
    if (!req.user) {
      next(new ApiError(401, "Authentication required", { code: "UNAUTHORIZED" }));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(
        new ApiError(403, "Forbidden: insufficient permissions for this action", {
          code: "FORBIDDEN",
        })
      );
      return;
    }
    next();
  };
}
