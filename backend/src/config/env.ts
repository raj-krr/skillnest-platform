import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const rawEnv = {
  ...process.env,
  MONGO_URI: process.env.MONGO_URI || process.env.MONGO_URL,
};

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGO_URI: z
    .string()
    .min(1, "MONGO_URI is required")
    .default("mongodb://127.0.0.1:27017/skillnest"),
  JWT_SECRET: z
    .string()
    .min(16, "JWT_SECRET must be at least 16 characters")
    .default("skillnest_local_dev_secret_change_in_prod"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CORS_ORIGIN: z
    .string()
    .default("http://localhost:5173,https://skillnest-platform-one.vercel.app"),
  AUTO_SEED: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
});

const parsed = envSchema.safeParse(rawEnv);

if (!parsed.success) {
  console.error("Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

if (
  parsed.data.NODE_ENV === "production" &&
  parsed.data.JWT_SECRET.includes("skillnest_local_dev_secret")
) {
  console.error("FATAL: Refusing to start in production with default JWT_SECRET.");
  process.exit(1);
}

export type AppEnv = z.infer<typeof envSchema>;
export const env: AppEnv = parsed.data;
