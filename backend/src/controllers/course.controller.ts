import type { Request, Response } from "express";
import {
  createCourse,
  deleteCourse,
  getCourseById,
  listCourses,
  updateCourse,
} from "../services/course.service.js";
import { ApiError } from "../utils/ApiError.js";
import { sendSuccess } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import type {
  CreateCourseInput,
  ListCoursesQuery,
  UpdateCourseInput,
} from "../validators/course.validator.js";

export const list = asyncHandler(async (req: Request, res: Response) => {
  const isAdmin = req.user?.role === "admin";
  const courses = await listCourses(req.query as ListCoursesQuery, isAdmin);
  return sendSuccess(res, 200, "Courses retrieved successfully", { courses });
});

export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const courseId = String(req.params.id ?? "");
  const course = await getCourseById(courseId);
  return sendSuccess(res, 200, "Course retrieved successfully", { course });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required", { code: "UNAUTHORIZED" });
  }
  const course = await createCourse(req.body as CreateCourseInput, req.user._id);
  return sendSuccess(res, 201, "Course created successfully", { course });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const courseId = String(req.params.id ?? "");
  const course = await updateCourse(courseId, req.body as UpdateCourseInput);
  return sendSuccess(res, 200, "Course updated successfully", { course });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const courseId = String(req.params.id ?? "");
  const result = await deleteCourse(courseId);
  return sendSuccess(res, 200, "Course deleted successfully", result);
});
