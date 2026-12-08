import type { HydratedDocument, Types } from "mongoose";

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

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: Date;
}

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserMethods {
  comparePassword(candidatePassword: string): Promise<boolean>;
  toSafeJSON(): SafeUser;
}

export type UserDocument = HydratedDocument<IUser, IUserMethods>;

export interface ICourse {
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
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEnrollment {
  user: Types.ObjectId;
  course: Types.ObjectId;
  status: EnrollmentStatus;
  progressPercent: number;
  createdAt: Date;
  updatedAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      user?: UserDocument;
    }
  }
}
