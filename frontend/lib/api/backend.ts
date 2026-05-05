import type { ZodType } from "zod";

import { serverEnv } from "@/lib/env";
import { ApiError, messageFromPayload, parseResponsePayload } from "@/lib/api/fetcher";

type BackendRequestInit = RequestInit & {
  token?: string;
};

function buildBackendUrl(path: string) {
  return new URL(path, serverEnv.API_BASE_URL.endsWith("/") ? serverEnv.API_BASE_URL : `${serverEnv.API_BASE_URL}/`);
}

export async function backendRequest<T>(
  path: string,
  schema: ZodType<T>,
  init?: BackendRequestInit,
) {
  const { token, headers, ...requestInit } = init ?? {};
  const resolvedHeaders = new Headers(headers);

  resolvedHeaders.set("Accept", "application/json");

  if (token) {
    resolvedHeaders.set("Authorization", `Bearer ${token}`);
  }

  if (requestInit.body instanceof FormData) {
    resolvedHeaders.delete("Content-Type");
  }

  const response = await fetch(buildBackendUrl(path), {
    ...requestInit,
    headers: resolvedHeaders,
    cache: "no-store",
  });
  const payload = await parseResponsePayload(response);

  if (!response.ok) {
    throw new ApiError(
      messageFromPayload(payload, "Backend request failed."),
      response.status,
      payload,
    );
  }

  return schema.parse(payload);
}
