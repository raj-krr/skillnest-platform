import type { Request, Response } from "express";
import {
  adminRemoveEnrollment,
  enrollInCourse,
  listAllEnrollmentsAdmin,
  listUserEnrollments,
  unenrollFromCourse,
  updateEnrollmentProgress,
} from "../services/enrollment.service.js";
import { ApiError } from "../utils/ApiError.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const enroll = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required", { code: "UNAUTHORIZED" });
  }
  const { courseId } = req.body as { courseId: string };
  const enrollment = await enrollInCourse(req.user._id, courseId);
  return sendSuccess(res, 201, "Enrolled in course successfully", { enrollment });
});

export const myEnrollments = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required", { code: "UNAUTHORIZED" });
  }
  const enrollments = await listUserEnrollments(req.user._id);
  return sendSuccess(res, 200, "Enrollments retrieved successfully", { enrollments });
});

export const updateProgress = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required", { code: "UNAUTHORIZED" });
  }
  const enrollmentId = String(req.params.id ?? "");
  const { progressPercent } = req.body as { progressPercent: number };
  const updated = await updateEnrollmentProgress(req.user._id, enrollmentId, progressPercent);
  return sendSuccess(res, 200, "Progress updated", { enrollment: updated });
});

export const unenroll = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required", { code: "UNAUTHORIZED" });
  }
  const enrollmentId = String(req.params.id ?? "");
  const result = await unenrollFromCourse(req.user._id, enrollmentId);
  return sendSuccess(res, 200, "Unenrolled from course", result);
});

export const listAllAdmin = asyncHandler(async (_req: Request, res: Response) => {
  const enrollments = await listAllEnrollmentsAdmin();
  return sendSuccess(res, 200, "All platform enrollments retrieved", { enrollments });
});

export const removeAdmin = asyncHandler(async (req: Request, res: Response) => {
  const enrollmentId = String(req.params.id ?? "");
  const result = await adminRemoveEnrollment(enrollmentId);
  return sendSuccess(res, 200, "Enrollment removed by admin", result);
});
