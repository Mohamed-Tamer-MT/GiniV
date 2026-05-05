import { NextResponse } from "next/server";

import { legacyFeedResponseSchema } from "@/lib/api/contracts";
import { backendRequest } from "@/lib/api/backend";
import { getErrorMessage } from "@/lib/api/fetcher";
import { getSessionToken } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const token = await getSessionToken();

    if (!token) {
      return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
    }

    const feed = await backendRequest("/feed", legacyFeedResponseSchema, {
      token,
    });

    return NextResponse.json(feed);
  } catch (error) {
    const status = error instanceof Error && "status" in error ? Number(error.status) : 500;

    return NextResponse.json(
      { message: getErrorMessage(error, "Unable to load the feed.") },
      { status },
    );
  }
}
