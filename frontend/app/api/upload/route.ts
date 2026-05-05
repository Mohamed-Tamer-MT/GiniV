import { NextResponse } from "next/server";

import { normalizeUploadedPost, uploadedPostSchema } from "@/lib/api/contracts";
import { backendRequest } from "@/lib/api/backend";
import { getErrorMessage } from "@/lib/api/fetcher";
import { getSessionToken } from "@/lib/auth/server";

export async function POST(request: Request) {
  try {
    const token = await getSessionToken();

    if (!token) {
      return NextResponse.json({ message: "Unauthenticated." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const caption = formData.get("caption");

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "A file is required." }, { status: 400 });
    }

    const backendFormData = new FormData();
    backendFormData.append("file", file, file.name);
    backendFormData.append("caption", typeof caption === "string" ? caption : "");

    const uploaded = await backendRequest("/upload", uploadedPostSchema, {
      method: "POST",
      body: backendFormData,
      token,
    });

    return NextResponse.json(normalizeUploadedPost(uploaded));
  } catch (error) {
    const status = error instanceof Error && "status" in error ? Number(error.status) : 500;

    return NextResponse.json(
      { message: getErrorMessage(error, "Unable to upload the post.") },
      { status },
    );
  }
}
