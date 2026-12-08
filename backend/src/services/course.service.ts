import type { FilterQuery, SortOrder, Types } from "mongoose";
import { Course } from "../models/Course.model.js";
import { Enrollment } from "../models/Enrollment.model.js";
import type { ICourse } from "../types/domain.js";
import { ApiError } from "../utils/ApiError.js";
import type {
  CreateCourseInput,
  ListCoursesQuery,
  UpdateCourseInput,
} from "../validators/course.validator.js";

export interface CourseDTO extends Omit<ICourse, "createdBy"> {
  id: string;
  createdBy?: Types.ObjectId;
  enrolledCount: number;
}

export async function listCourses(
  filters: ListCoursesQuery = {},
  isAdmin = false
): Promise<CourseDTO[]> {
  const query: FilterQuery<ICourse> = {};

  if (!isAdmin || filters.includeDrafts !== "true") {
    query.isPublished = true;
  }
  if (filters.category) {
    query.category = filters.category;
  }
  if (filters.level) {
    query.level = filters.level;
  }
  if (filters.format) {
    query.format = filters.format;
  }
  if (filters.search) {
    const regex = new RegExp(filters.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = [{ title: regex }, { shortDescription: regex }, { instructor: regex }];
  }

  const sortOrder: Record<string, SortOrder> =
    filters.sort === "price_asc"
      ? { priceInr: 1, createdAt: -1 }
      : filters.sort === "price_desc"
        ? { priceInr: -1, createdAt: -1 }
        : { createdAt: -1 };

  const courses = await Course.find(query).sort(sortOrder).lean();

  const counts = await Enrollment.aggregate<{ _id: Types.ObjectId; enrolledCount: number }>([
    { $group: { _id: "$course", enrolledCount: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.enrolledCount]));

  const mapped: CourseDTO[] = courses.map((course) => ({
    ...course,
    id: course._id.toString(),
    enrolledCount: countMap.get(course._id.toString()) ?? 0,
  }));

  if (filters.sort === "popular") {
    mapped.sort((a, b) => b.enrolledCount - a.enrolledCount);
  }
  return mapped;
}

export async function getCourseById(courseId: string): Promise<CourseDTO> {
  const course = await Course.findById(courseId).lean();
  if (!course) {
    throw new ApiError(404, "Course not found", { code: "COURSE_NOT_FOUND" });
  }

  const enrolledCount = await Enrollment.countDocuments({ course: course._id });
  return {
    ...course,
    id: course._id.toString(),
    enrolledCount,
  };
}

export async function createCourse(
  payload: CreateCourseInput,
  adminUserId: Types.ObjectId
): Promise<CourseDTO> {
  const created = await Course.create({
    ...payload,
    createdBy: adminUserId,
  });
  return {
    ...created.toObject(),
    id: created._id.toString(),
    enrolledCount: 0,
  };
}

export async function updateCourse(
  courseId: string,
  updates: UpdateCourseInput
): Promise<CourseDTO> {
  const updated = await Course.findByIdAndUpdate(
    courseId,
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new ApiError(404, "Course not found", { code: "COURSE_NOT_FOUND" });
  }

  const enrolledCount = await Enrollment.countDocuments({ course: updated._id });
  return {
    ...updated,
    id: updated._id.toString(),
    enrolledCount,
  };
}

export async function deleteCourse(courseId: string): Promise<{ deletedId: string }> {
  const deleted = await Course.findByIdAndDelete(courseId);
  if (!deleted) {
    throw new ApiError(404, "Course not found", { code: "COURSE_NOT_FOUND" });
  }

  await Enrollment.deleteMany({ course: courseId });
  return { deletedId: courseId };
}
