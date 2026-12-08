import assert from "node:assert/strict";
import test from "node:test";
import type { Request, Response } from "express";
import { z } from "zod";
import { buildAllowedOrigins } from "../src/app.js";
import { requireRole } from "../src/middlewares/auth.middleware.js";
import { globalErrorHandler } from "../src/middlewares/error.middleware.js";
import { notFoundHandler } from "../src/middlewares/notFound.middleware.js";
import { validate } from "../src/middlewares/validate.middleware.js";
import type { UserDocument } from "../src/types/domain.js";
import { ApiError } from "../src/utils/ApiError.js";
import { registerSchema } from "../src/validators/auth.validator.js";
import { createCourseSchema } from "../src/validators/course.validator.js";

interface MockRes {
  statusCode: number | null;
  body: Record<string, unknown> | null;
  status(code: number): MockRes;
  json(payload: Record<string, unknown>): MockRes;
}

function createMockRes(): MockRes {
  return {
    statusCode: null,
    body: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: Record<string, unknown>) {
      this.body = payload;
      return this;
    },
  };
}

test("globalErrorHandler formats ApiError cleanly", () => {
  const err = new ApiError(404, "Course not found", { code: "COURSE_NOT_FOUND" });
  const res = createMockRes();
  globalErrorHandler(
    err,
    { method: "GET", originalUrl: "/api/v1/courses/1" } as Request,
    res as unknown as Response,
    () => {}
  );

  assert.equal(res.statusCode, 404);
  assert.equal(res.body?.success, false);
  assert.equal(res.body?.code, "COURSE_NOT_FOUND");
  assert.equal(res.body?.message, "Course not found");
});

test("globalErrorHandler converts ZodError into structured 400 VALIDATION_ERROR", () => {
  const schema = z.object({ email: z.string().email() });
  let captured: unknown = null;
  try {
    schema.parse({ email: "not-an-email" });
  } catch (err) {
    captured = err;
  }

  const res = createMockRes();
  globalErrorHandler(
    captured,
    { method: "POST", originalUrl: "/api/v1/auth/login" } as Request,
    res as unknown as Response,
    () => {}
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body?.code, "VALIDATION_ERROR");
  const details = res.body?.details as Array<{ field: string; message: string }>;
  assert.equal(details[0]?.field, "email");
});

test("globalErrorHandler converts Mongo duplicate key error (11000) into 409 CONFLICT", () => {
  const dupErr = { code: 11000, keyPattern: { email: 1 } };
  const res = createMockRes();
  globalErrorHandler(
    dupErr,
    { method: "POST", originalUrl: "/api/v1/auth/register" } as Request,
    res as unknown as Response,
    () => {}
  );

  assert.equal(res.statusCode, 409);
  assert.equal(res.body?.code, "DUPLICATE_RESOURCE");
});

test("globalErrorHandler converts Mongoose CastError into 400 INVALID_ID", () => {
  const castErr = { name: "CastError", path: "_id" };
  const res = createMockRes();
  globalErrorHandler(
    castErr,
    { method: "GET", originalUrl: "/api/v1/courses/bad" } as Request,
    res as unknown as Response,
    () => {}
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body?.code, "INVALID_ID");
});

test("globalErrorHandler converts JWT errors into 401 UNAUTHORIZED", () => {
  const jwtErr = { name: "TokenExpiredError" };
  const res = createMockRes();
  globalErrorHandler(
    jwtErr,
    { method: "GET", originalUrl: "/api/v1/enrollments/my" } as Request,
    res as unknown as Response,
    () => {}
  );

  assert.equal(res.statusCode, 401);
  assert.equal(res.body?.code, "TOKEN_EXPIRED");
});

test("notFoundHandler forwards 404 ApiError to next()", () => {
  let forwarded: unknown = null;
  notFoundHandler(
    { method: "GET", originalUrl: "/unknown" } as Request,
    {} as Response,
    (err?: unknown) => {
      forwarded = err;
    }
  );

  assert.ok(forwarded instanceof ApiError);
  assert.equal(forwarded.statusCode, 404);
  assert.equal(forwarded.code, "ROUTE_NOT_FOUND");
});

test("registerSchema rejects role escalation attempts with strict mode", () => {
  let forwarded: unknown = null;
  const middleware = validate(registerSchema);
  middleware(
    {
      body: {
        name: "Test User",
        email: "test@example.com",
        password: "Password123!",
        role: "admin",
      },
      params: {},
      query: {},
    } as Request,
    {} as Response,
    (err?: unknown) => {
      forwarded = err;
    }
  );

  assert.ok(forwarded instanceof z.ZodError);
});

test("createCourseSchema validates numeric coercion and rejects short titles", () => {
  let forwarded: unknown = null;
  const middleware = validate(createCourseSchema);
  middleware(
    {
      body: {
        title: "AB",
        shortDescription: "Too short",
        description: "Short",
        category: "Web Development",
        durationWeeks: 4,
        instructor: "A",
      },
      params: {},
      query: {},
    } as Request,
    {} as Response,
    (err?: unknown) => {
      forwarded = err;
    }
  );
  assert.ok(forwarded instanceof z.ZodError);
});

test("requireRole blocks non-admin users with 403 FORBIDDEN", () => {
  let forwarded: unknown = null;
  requireRole("admin")(
    { user: { role: "student" } as UserDocument } as Request,
    {} as Response,
    (err?: unknown) => {
      forwarded = err;
    }
  );

  assert.ok(forwarded instanceof ApiError);
  assert.equal(forwarded.statusCode, 403);
  assert.equal(forwarded.code, "FORBIDDEN");
});

test("buildAllowedOrigins includes Vercel production frontend without trailing slash", () => {
  const allowed = buildAllowedOrigins();
  assert.ok(allowed.has("https://skillnest-platform-one.vercel.app"));
});
