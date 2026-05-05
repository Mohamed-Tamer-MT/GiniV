import { NextResponse } from "next/server";

import { backendRequest } from "@/lib/api/backend";
import { deletePostResponseSchema } from "@/lib/api/contracts";
import { getErrorMessage } from "@/lib/api/fetcher";
import { getSessionToken } from "@/lib/auth/server";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ postId: string }> },
) {
  try {
    const token = await getSessionToken();

    if (!token) {
      return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
    }

    const { postId } = await context.params;
    const response = await backendRequest(
      `/posts/${postId}`,
      deletePostResponseSchema,
      {
        method: "DELETE",
        token,
      },
    );

    return NextResponse.json(response);
  } catch (error) {
    const status = error instanceof Error && "status" in error ? Number(error.status) : 500;

    return NextResponse.json(
      { message: getErrorMessage(error, "Unable to delete the post.") },
      { status },
    );
  }
}
