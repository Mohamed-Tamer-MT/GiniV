import { NextResponse } from "next/server";

import { userSchema } from "@/lib/api/contracts";
import { backendRequest } from "@/lib/api/backend";
import { getErrorMessage } from "@/lib/api/fetcher";
import { authenticateUser } from "@/lib/auth/server";
import { sessionCookieName, sessionCookieOptions } from "@/lib/auth/session";
import { signUpFormSchema } from "@/lib/forms/schemas";

export async function POST(request: Request) {
  try {
    const payload = signUpFormSchema.parse(await request.json());

    await backendRequest("/auth/register", userSchema, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: payload.email,
        password: payload.password,
        display_name: payload.displayName || undefined,
      }),
    });

    const session = await authenticateUser(payload.email, payload.password);
    const response = NextResponse.json({ user: session.user }, { status: 201 });

    response.cookies.set(sessionCookieName, session.token, sessionCookieOptions);

    return response;
  } catch (error) {
    const status = error instanceof Error && "status" in error ? Number(error.status) : 500;

    return NextResponse.json(
      { message: getErrorMessage(error, "Unable to create the account.") },
      { status },
    );
  }
}
