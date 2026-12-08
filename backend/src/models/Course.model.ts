import mongoose, { Schema } from "mongoose";
import type { ICourse } from "../types/domain.js";

const courseSchema = new Schema<ICourse>(
  {
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
      minlength: 3,
      maxlength: 140,
    },
    shortDescription: {
      type: String,
      required: [true, "Short description is required"],
      trim: true,
      maxlength: 280,
    },
    description: {
      type: String,
      required: [true, "Course description is required"],
      trim: true,
      maxlength: 4000,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Web Development", "UI/UX Design", "AI & Data", "Product & Career", "Cloud & DevOps"],
    },
    format: {
      type: String,
      enum: ["Course", "Workshop"],
      default: "Course",
    },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: "Beginner",
    },
    durationWeeks: {
      type: Number,
      required: true,
      min: 1,
      max: 52,
    },
    priceInr: {
      type: Number,
      default: 0,
      min: 0,
      max: 500000,
    },
    instructor: {
      type: String,
      required: [true, "Instructor name is required"],
      trim: true,
      maxlength: 100,
    },
    syllabus: {
      type: [String],
      default: [],
    },
    maxSeats: {
      type: Number,
      default: 40,
      min: 1,
      max: 5000,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

courseSchema.index({ title: "text", shortDescription: "text", category: 1 });

export const Course = mongoose.model<ICourse>("Course", courseSchema);
