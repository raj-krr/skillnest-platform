import { z } from "zod";

const objectIdRegex = /^[a-f\d]{24}$/i;

export const enrollBodySchema = z
  .object({
    courseId: z.string().regex(objectIdRegex, "Invalid course ID format"),
  })
  .strict();

export const enrollmentIdParamsSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid enrollment ID format"),
});

export const updateProgressBodySchema = z
  .object({
    progressPercent: z.coerce.number().min(0).max(100),
  })
  .strict();

export const enrollSchema = { body: enrollBodySchema };
export const enrollmentIdParamSchema = { params: enrollmentIdParamsSchema };
export const updateProgressSchema = {
  params: enrollmentIdParamsSchema,
  body: updateProgressBodySchema,
};
