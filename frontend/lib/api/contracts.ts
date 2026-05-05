import { z } from "zod";

export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  role: z.enum(["user", "creator", "moderator", "admin"]),
  display_name: z.string().nullable().optional(),
  handle: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  is_active: z.boolean().optional(),
  is_superuser: z.boolean().optional(),
  is_verified: z.boolean().optional(),
});

export const authSessionSchema = z.object({
  user: userSchema,
});

export const authTokenSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().min(1),
});

export const mediaAssetSchema = z.object({
  public_url: z.string().url(),
  kind: z.enum(["image", "video"]),
  original_filename: z.string(),
});

export const uploadedPostSchema = z.object({
  id: z.string().uuid(),
  caption: z.string().nullable().optional(),
  created_at: z.string(),
  is_owner: z.boolean(),
  author: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
  }),
  media: z.array(mediaAssetSchema).min(1),
});

export const legacyFeedPostSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  caption: z.string().nullable().optional(),
  url: z.string().url(),
  file_type: z.enum(["image", "video"]),
  file_name: z.string(),
  created_at: z.string(),
  is_owner: z.boolean(),
  email: z.string().email(),
});

export const legacyFeedResponseSchema = z.object({
  posts: z.array(legacyFeedPostSchema),
});

export const deletePostResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export type User = z.infer<typeof userSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;
export type LegacyFeedPost = z.infer<typeof legacyFeedPostSchema>;
export type LegacyFeedResponse = z.infer<typeof legacyFeedResponseSchema>;
export type DeletePostResponse = z.infer<typeof deletePostResponseSchema>;

export function normalizeUploadedPost(post: z.infer<typeof uploadedPostSchema>): LegacyFeedPost {
  const media = post.media[0];

  return legacyFeedPostSchema.parse({
    id: post.id,
    user_id: post.author.id,
    caption: post.caption ?? "",
    url: media.public_url,
    file_type: media.kind,
    file_name: media.original_filename,
    created_at: post.created_at,
    is_owner: post.is_owner,
    email: post.author.email,
  });
}
