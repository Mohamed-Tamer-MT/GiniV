import { z } from "zod";

import { clientEnv } from "@/lib/env";

export const signInFormSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const signUpFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(40, "Display name must be 40 characters or less.")
    .optional()
    .or(z.literal("")),
  email: z.string().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Z]/, "Add at least one uppercase letter.")
    .regex(/[a-z]/, "Add at least one lowercase letter.")
    .regex(/[0-9]/, "Add at least one number."),
});

export const uploadFormSchema = z.object({
  caption: z
    .string()
    .trim()
    .max(280, "Captions should stay under 280 characters.")
    .default(""),
});

export type SignInFormValues = z.infer<typeof signInFormSchema>;
export type SignUpFormValues = z.infer<typeof signUpFormSchema>;
export type UploadFormValues = z.infer<typeof uploadFormSchema>;

const maxUploadBytes = clientEnv.NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB * 1024 * 1024;

export function validateUploadFile(file: File | null) {
  if (!file) {
    return "Choose an image or video to publish.";
  }

  if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
    return "Only image and video uploads are supported.";
  }

  if (file.size > maxUploadBytes) {
    return `Uploads must be ${clientEnv.NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB} MB or smaller.`;
  }

  return null;
}
