import type { Response } from "express";

/**
 * Standardized API response envelope for consistent client parsing.
 */
export class ApiResponse<T = unknown> {
  public readonly success: boolean;
  public readonly statusCode: number;
  public readonly message: string;
  public readonly data: T | null;
  public readonly meta?: Record<string, unknown>;

  constructor(
    statusCode: number,
    message: string,
    data: T | null = null,
    meta?: Record<string, unknown>
  ) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    if (meta !== undefined) {
      this.meta = meta;
    }
  }
}

export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T | null = null,
  meta?: Record<string, unknown>
): Response {
  return res.status(statusCode).json(new ApiResponse<T>(statusCode, message, data, meta));
}
