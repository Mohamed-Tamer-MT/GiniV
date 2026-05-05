import { z } from "zod";

const serverEnvSchema = z.object({
  API_BASE_URL: z.string().url().default("http://localhost:8000"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  SESSION_COOKIE_NAME: z.string().min(1).default("giniv_session"),
  SESSION_COOKIE_MAX_AGE_SECONDS: z.coerce.number().int().positive().default(3600),
  NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB: z.coerce.number().int().positive().default(50),
  NEXT_PUBLIC_SITE_NAME: z.string().min(1).default("giniV"),
});

const clientEnvSchema = z.object({
  NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB: z.coerce.number().int().positive().default(50),
  NEXT_PUBLIC_SITE_NAME: z.string().min(1).default("giniV"),
});

export const serverEnv = serverEnvSchema.parse({
  API_BASE_URL: process.env.API_BASE_URL,
  APP_URL: process.env.APP_URL,
  SESSION_COOKIE_NAME: process.env.SESSION_COOKIE_NAME,
  SESSION_COOKIE_MAX_AGE_SECONDS: process.env.SESSION_COOKIE_MAX_AGE_SECONDS,
  NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB: process.env.NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB,
  NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME,
});

export const clientEnv = clientEnvSchema.parse({
  NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB: process.env.NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB,
  NEXT_PUBLIC_SITE_NAME: process.env.NEXT_PUBLIC_SITE_NAME,
});

export const siteConfig = {
  name: clientEnv.NEXT_PUBLIC_SITE_NAME,
  description:
    "giniV is a premium AI-native photo and video platform designed for creator publishing, modern discovery, and future semantic media experiences.",
};
