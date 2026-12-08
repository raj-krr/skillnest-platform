import type { Types } from "mongoose";
import { Course } from "../models/Course.model.js";
import { Enrollment } from "../models/Enrollment.model.js";
import type { EnrollmentStatus, ICourse } from "../types/domain.js";
import { ApiError } from "../utils/ApiError.js";

type PopulatedCourse = ICourse & { _id: Types.ObjectId };
type PopulatedStudent = { _id: Types.ObjectId; name: string; email: string; role: string };

export interface EnrollmentDTO {
  id: string;
  status: EnrollmentStatus;
  progressPercent: number;
  enrolledAt: Date;
  course: PopulatedCourse & { id: string };
}

export interface AdminEnrollmentDTO {
  id: string;
  status: EnrollmentStatus;
  progressPercent: number;
  enrolledAt: Date;
  student: {
    id: string;
    name: string;
    email: string;
  };
  course: {
    id: string;
    title: string;
    category: string;
    format: string;
    priceInr: number;
    durationWeeks: number;
    instructor: string;
  };
}

export async function enrollInCourse(
  userId: Types.ObjectId,
  courseId: string
): Promise<EnrollmentDTO> {
  const course = await Course.findById(courseId);
  if (!course || !course.isPublished) {
    throw new ApiError(404, "Course is unavailable or does not exist", {
      code: "COURSE_NOT_FOUND",
    });
  }

  const existing = await Enrollment.findOne({ user: userId, course: courseId });
  if (existing) {
    throw new ApiError(409, "You are already enrolled in this course", {
      code: "ALREADY_ENROLLED",
    });
  }

  const currentSeats = await Enrollment.countDocuments({ course: courseId });
  if (currentSeats >= course.maxSeats) {
    throw new ApiError(409, "This course has reached maximum capacity", {
      code: "COURSE_FULL",
    });
  }

  const enrollment = await Enrollment.create({
    user: userId,
    course: courseId,
  });

  const populated = await Enrollment.findById(enrollment._id)
    .populate<{ course: PopulatedCourse }>("course")
    .lean();

  if (!populated || !populated.course) {
    throw new ApiError(500, "Failed to load enrollment details");
  }

  return {
    id: populated._id.toString(),
    status: populated.status,
    progressPercent: populated.progressPercent,
    enrolledAt: populated.createdAt,
    course: {
      ...populated.course,
      id: populated.course._id.toString(),
    },
  };
}

export async function listUserEnrollments(userId: Types.ObjectId): Promise<EnrollmentDTO[]> {
  const enrollments = await Enrollment.find({ user: userId })
    .populate<{ course: PopulatedCourse | null }>("course")
    .sort({ createdAt: -1 })
    .lean();

  return enrollments
    .filter((enr): enr is typeof enr & { course: PopulatedCourse } => enr.course !== null)
    .map((enr) => ({
      id: enr._id.toString(),
      status: enr.status,
      progressPercent: enr.progressPercent,
      enrolledAt: enr.createdAt,
      course: {
        ...enr.course,
        id: enr.course._id.toString(),
      },
    }));
}

export async function updateEnrollmentProgress(
  userId: Types.ObjectId,
  enrollmentId: string,
  progressPercent: number
): Promise<{ id: string; status: EnrollmentStatus; progressPercent: number }> {
  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) {
    throw new ApiError(404, "Enrollment record not found", { code: "ENROLLMENT_NOT_FOUND" });
  }
  if (enrollment.user.toString() !== userId.toString()) {
    throw new ApiError(403, "Cannot modify another user's enrollment", { code: "FORBIDDEN" });
  }

  enrollment.progressPercent = progressPercent;
  enrollment.status = progressPercent >= 100 ? "completed" : "active";
  await enrollment.save();

  return {
    id: enrollment._id.toString(),
    status: enrollment.status,
    progressPercent: enrollment.progressPercent,
  };
}

export async function unenrollFromCourse(
  userId: Types.ObjectId,
  enrollmentId: string
): Promise<{ deletedId: string }> {
  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) {
    throw new ApiError(404, "Enrollment record not found", { code: "ENROLLMENT_NOT_FOUND" });
  }
  if (enrollment.user.toString() !== userId.toString()) {
    throw new ApiError(403, "Cannot cancel another user's enrollment", { code: "FORBIDDEN" });
  }

  await enrollment.deleteOne();
  return { deletedId: enrollmentId };
}

export async function listAllEnrollmentsAdmin(): Promise<AdminEnrollmentDTO[]> {
  const enrollments = await Enrollment.find()
    .populate<{ user: PopulatedStudent | null }>("user", "name email role")
    .populate<{ course: PopulatedCourse | null }>(
      "course",
      "title category format priceInr durationWeeks instructor"
    )
    .sort({ createdAt: -1 })
    .lean();

  return enrollments
    .filter(
      (enr): enr is typeof enr & { user: PopulatedStudent; course: PopulatedCourse } =>
        enr.user !== null && enr.course !== null
    )
    .map((enr) => ({
      id: enr._id.toString(),
      status: enr.status,
      progressPercent: enr.progressPercent,
      enrolledAt: enr.createdAt,
      student: {
        id: enr.user._id.toString(),
        name: enr.user.name,
        email: enr.user.email,
      },
      course: {
        id: enr.course._id.toString(),
        title: enr.course.title,
        category: enr.course.category,
        format: enr.course.format,
        priceInr: enr.course.priceInr,
        durationWeeks: enr.course.durationWeeks,
        instructor: enr.course.instructor,
      },
    }));
}

export async function adminRemoveEnrollment(enrollmentId: string): Promise<{ deletedId: string }> {
  const deleted = await Enrollment.findByIdAndDelete(enrollmentId);
  if (!deleted) {
    throw new ApiError(404, "Enrollment record not found", { code: "ENROLLMENT_NOT_FOUND" });
  }
  return { deletedId: enrollmentId };
}
