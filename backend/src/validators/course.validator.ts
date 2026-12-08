import { z } from "zod";

const objectIdRegex = /^[a-f\d]{24}$/i;

const categories = [
  "Web Development",
  "UI/UX Design",
  "AI & Data",
  "Product & Career",
  "Cloud & DevOps",
] as const;

const formats = ["Course", "Workshop"] as const;
const levels = ["Beginner", "Intermediate", "Advanced"] as const;

export const courseIdParamsSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid course ID format"),
});

export const listCoursesQueryZodSchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.enum(categories).optional(),
  level: z.enum(levels).optional(),
  format: z.enum(formats).optional(),
  includeDrafts: z.enum(["true", "false"]).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "popular"]).optional(),
});

export const createCourseBodySchema = z
  .object({
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(140),
    shortDescription: z
      .string()
      .trim()
      .min(10, "Short description must be at least 10 characters")
      .max(280),
    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters")
      .max(4000),
    category: z.enum(categories),
    format: z.enum(formats).default("Course"),
    level: z.enum(levels).default("Beginner"),
    durationWeeks: z.coerce.number().int().min(1).max(52),
    priceInr: z.coerce.number().min(0).max(500000).default(0),
    instructor: z.string().trim().min(2).max(100),
    syllabus: z.array(z.string().trim().min(2).max(160)).max(25).default([]),
    maxSeats: z.coerce.number().int().min(1).max(5000).default(40),
    isPublished: z.boolean().default(true),
  })
  .strict();

export const updateCourseBodySchema = createCourseBodySchema
  .partial()
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "Provide at least one field to update",
  });

export type ListCoursesQuery = z.infer<typeof listCoursesQueryZodSchema>;
export type CreateCourseInput = z.infer<typeof createCourseBodySchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseBodySchema>;

export const courseIdParamSchema = { params: courseIdParamsSchema };
export const listCoursesQuerySchema = { query: listCoursesQueryZodSchema };
export const createCourseSchema = { body: createCourseBodySchema };
export const updateCourseSchema = {
  params: courseIdParamsSchema,
  body: updateCourseBodySchema,
};
