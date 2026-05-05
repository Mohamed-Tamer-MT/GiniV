"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { LegacyFeedPost, LegacyFeedResponse } from "@/lib/api/contracts";
import {
  legacyFeedPostSchema,
  normalizeUploadedPost,
  uploadedPostSchema,
} from "@/lib/api/contracts";
import { ApiError, messageFromPayload } from "@/lib/api/fetcher";
import { FEED_QUERY_KEY } from "@/features/feed/hooks/use-feed";

type UploadVariables = {
  file: File;
  caption: string;
  onProgress?: (progress: number) => void;
};

function uploadWithProgress({
  file,
  caption,
  onProgress,
}: UploadVariables): Promise<LegacyFeedPost> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open("POST", "/api/upload");
    request.responseType = "json";

    request.upload.onprogress = (event) => {
      if (!event.lengthComputable) {
        return;
      }

      onProgress?.(Math.round((event.loaded / event.total) * 100));
    };

    request.onerror = () => {
      reject(new ApiError("Network error while uploading.", 0));
    };

    request.onload = () => {
      const payload = request.response ?? tryParseJson(request.responseText);

      if (request.status < 200 || request.status >= 300) {
        reject(
          new ApiError(
            messageFromPayload(payload, "Upload failed."),
            request.status,
            payload,
          ),
        );
        return;
      }

      try {
        const parsedPost = uploadedPostSchema.safeParse(payload);

        if (parsedPost.success) {
          resolve(normalizeUploadedPost(parsedPost.data));
          return;
        }

        resolve(legacyFeedPostSchema.parse(payload));
      } catch (error) {
        reject(error);
      }
    };

    const formData = new FormData();
    formData.append("file", file);
    formData.append("caption", caption);
    request.send(formData);
  });
}

function tryParseJson(value: string) {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return value;
  }
}

export function useUploadPost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadWithProgress,
    onSuccess: (post) => {
      queryClient.setQueryData<LegacyFeedResponse>(FEED_QUERY_KEY, (current) => {
        if (!current) {
          return { posts: [post] };
        }

        return {
          ...current,
          posts: [post, ...current.posts],
        };
      });

      toast.success("Post published on giniV.");
    },
  });
}
