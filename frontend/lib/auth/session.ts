import { serverEnv } from "@/lib/env";

export const sessionCookieName = serverEnv.SESSION_COOKIE_NAME;

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: serverEnv.SESSION_COOKIE_MAX_AGE_SECONDS,
};
