import { z } from "zod";

export const registerBodySchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
    email: z.string().trim().email("Please provide a valid email address").toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password must not exceed 128 characters"),
  })
  .strict();

export const loginBodySchema = z
  .object({
    email: z.string().trim().email("Please provide a valid email address").toLowerCase(),
    password: z.string().min(1, "Password is required"),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerBodySchema>;
export type LoginInput = z.infer<typeof loginBodySchema>;

export const registerSchema = { body: registerBodySchema };
export const loginSchema = { body: loginBodySchema };
