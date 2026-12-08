export interface ApiErrorOptions {
  code?: string;
  details?: unknown;
}

/**
 * Custom operational error class processed uniformly by the global error handler.
 */
export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details: unknown;
  public readonly isOperational: boolean;

  constructor(statusCode: number, message: string, options: ApiErrorOptions = {}) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = options.code ?? "API_ERROR";
    this.details = options.details ?? null;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
