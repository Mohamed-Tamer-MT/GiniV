import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { authTokenSchema, userSchema } from "@/lib/api/contracts";
import { backendRequest } from "@/lib/api/backend";
import { sessionCookieName } from "@/lib/auth/session";

export async function getSessionToken() {
  return (await cookies()).get(sessionCookieName)?.value ?? null;
}

export async function getCurrentUser() {
  const token = await getSessionToken();

  if (!token) {
    return null;
  }

  try {
    return await backendRequest("/users/me", userSchema, { token });
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return user;
}

export async function authenticateUser(email: string, password: string) {
  const token = await backendRequest("/auth/jwt/login", authTokenSchema, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      username: email,
      password,
    }),
  });
  const user = await backendRequest("/users/me", userSchema, {
    token: token.access_token,
  });

  return {
    token: token.access_token,
    user,
  };
}
