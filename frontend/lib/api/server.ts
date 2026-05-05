import { legacyFeedResponseSchema } from "@/lib/api/contracts";
import { backendRequest } from "@/lib/api/backend";
import { getSessionToken } from "@/lib/auth/server";

export async function getFeedForSession() {
  const token = await getSessionToken();

  if (!token) {
    return null;
  }

  try {
    return await backendRequest("/feed", legacyFeedResponseSchema, {
      token,
    });
  } catch {
    return null;
  }
}
