export type UserRole = "student" | "admin";

export type CourseCategory =
  | "Web Development"
  | "UI/UX Design"
  | "AI & Data"
  | "Product & Career"
  | "Cloud & DevOps";

export type CourseFormat = "Course" | "Workshop";
export type CourseLevel = "Beginner" | "Intermediate" | "Advanced";
export type EnrollmentStatus = "active" | "completed";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
}

export interface Course {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  category: CourseCategory;
  format: CourseFormat;
  level: CourseLevel;
  durationWeeks: number;
  priceInr: number;
  instructor: string;
  syllabus: string[];
  maxSeats: number;
  isPublished: boolean;
  enrolledCount?: number;
  createdAt?: string;
  isClone?: boolean;
}

export type CoursePayload = Omit<Course, "id" | "enrolledCount" | "createdAt" | "isClone">;

export interface Enrollment {
  id: string;
  status: EnrollmentStatus;
  progressPercent: number;
  enrolledAt: string;
  course: Course;
}

export interface AdminEnrollment {
  id: string;
  status: EnrollmentStatus;
  progressPercent: number;
  enrolledAt: string;
  student: {
    id: string;
    name: string;
    email: string;
  };
  course: {
    id: string;
    title: string;
    category: CourseCategory;
    format: CourseFormat;
    priceInr: number;
    durationWeeks: number;
    instructor: string;
  };
}

export interface ApiEnvelope<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface CourseListParams {
  search?: string;
  category?: string;
  level?: string;
  format?: string;
  includeDrafts?: "true" | "false";
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
}
