import { NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/fetcher";
import { authenticateUser } from "@/lib/auth/server";
import { sessionCookieName, sessionCookieOptions } from "@/lib/auth/session";
import { signInFormSchema } from "@/lib/forms/schemas";

export async function POST(request: Request) {
  try {
    const payload = signInFormSchema.parse(await request.json());
    const session = await authenticateUser(payload.email, payload.password);
    const response = NextResponse.json({ user: session.user });

    response.cookies.set(sessionCookieName, session.token, sessionCookieOptions);

    return response;
  } catch (error) {
    const status = error instanceof Error && "status" in error ? Number(error.status) : 500;

    return NextResponse.json(
      { message: getErrorMessage(error, "Unable to sign in.") },
      { status },
    );
  }
}
