"use client";

import { useMutation } from "@tanstack/react-query";

import type { SignInFormValues, SignUpFormValues } from "@/lib/forms/schemas";
import { authSessionSchema } from "@/lib/api/contracts";
import { apiRequest } from "@/lib/api/fetcher";

function postJson<TBody extends object>(url: string, body: TBody) {
  return apiRequest(url, authSessionSchema, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export function useSignInMutation() {
  return useMutation({
    mutationFn: (values: SignInFormValues) => postJson("/api/auth/login", values),
  });
}

export function useSignUpMutation() {
  return useMutation({
    mutationFn: (values: SignUpFormValues) => postJson("/api/auth/register", values),
  });
}
