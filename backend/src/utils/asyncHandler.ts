import type { NextFunction, Request, RequestHandler, Response } from "express";

type AsyncRequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown> | unknown;

/**
 * Wraps async Express handlers so rejected promises always reach the global error middleware.
 */
export function asyncHandler(fn: AsyncRequestHandler): RequestHandler {
  return function wrappedHandler(req: Request, res: Response, next: NextFunction): void {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
