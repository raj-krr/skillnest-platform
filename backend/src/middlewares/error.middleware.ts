import type { ErrorRequestHandler, NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

interface ValidationIssue {
  field: string;
  message: string;
}

interface MongoLikeError {
  name?: string;
  type?: string;
  path?: string;
  code?: number;
  stack?: string;
  keyPattern?: Record<string, unknown>;
  keyValue?: Record<string, unknown>;
  errors?: Record<string, { path?: string; message?: string }>;
}

function formatZodIssues(zodErr: ZodError): ValidationIssue[] {
  return zodErr.issues.map((issue) => ({
    field: issue.path.join(".") || "request",
    message: issue.message,
  }));
}

function normalizeError(err: unknown): ApiError {
  if (err instanceof ApiError) {
    return err;
  }

  if (err instanceof ZodError) {
    return new ApiError(400, "Request validation failed", {
      code: "VALIDATION_ERROR",
      details: formatZodIssues(err),
    });
  }

  const candidate = err as MongoLikeError | undefined;

  if (candidate?.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return new ApiError(400, "Malformed JSON payload in request body", {
      code: "MALFORMED_JSON",
    });
  }

  if (candidate?.name === "CastError") {
    return new ApiError(400, `Invalid identifier format for '${candidate.path || "id"}'`, {
      code: "INVALID_ID",
    });
  }

  if (candidate?.name === "ValidationError") {
    const details = Object.values(candidate.errors || {}).map((item) => ({
      field: item.path || "field",
      message: item.message || "Validation failed",
    }));
    return new ApiError(400, "Database schema validation failed", {
      code: "SCHEMA_VALIDATION_ERROR",
      details,
    });
  }

  if (candidate?.code === 11000) {
    const fields = Object.keys(candidate.keyPattern || candidate.keyValue || {});
    const label = fields.length > 0 ? fields.join(", ") : "resource";
    return new ApiError(409, `Duplicate value for ${label}; record already exists`, {
      code: "DUPLICATE_RESOURCE",
      details: fields,
    });
  }

  if (candidate?.name === "JsonWebTokenError") {
    return new ApiError(401, "Invalid authentication token", {
      code: "INVALID_TOKEN",
    });
  }

  if (candidate?.name === "TokenExpiredError") {
    return new ApiError(401, "Authentication token has expired", {
      code: "TOKEN_EXPIRED",
    });
  }

  return new ApiError(500, "An unexpected internal server error occurred", {
    code: "INTERNAL_SERVER_ERROR",
  });
}

/**
 * Global Express error handling middleware.
 */
export const globalErrorHandler: ErrorRequestHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const normalized = normalizeError(err);

  if (normalized.statusCode >= 500 && env.NODE_ENV !== "test") {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);
  }

  const payload: Record<string, unknown> = {
    success: false,
    statusCode: normalized.statusCode,
    code: normalized.code,
    message: normalized.message,
  };

  if (normalized.details) {
    payload.details = normalized.details;
  }

  const stack = (err as { stack?: string } | undefined)?.stack;
  if (env.NODE_ENV === "development" && stack && normalized.statusCode >= 500) {
    payload.stack = stack;
  }

  res.status(normalized.statusCode).json(payload);
};
