"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { LegacyFeedResponse } from "@/lib/api/contracts";
import {
  deletePostResponseSchema,
  legacyFeedResponseSchema,
} from "@/lib/api/contracts";
import { apiRequest } from "@/lib/api/fetcher";

export const FEED_QUERY_KEY = ["feed", "home"];

export function useFeed(initialData?: LegacyFeedResponse | null) {
  return useQuery({
    queryKey: FEED_QUERY_KEY,
    queryFn: () => apiRequest("/api/feed", legacyFeedResponseSchema),
    initialData: initialData ?? undefined,
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) =>
      apiRequest(`/api/posts/${postId}`, deletePostResponseSchema, {
        method: "DELETE",
      }),
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: FEED_QUERY_KEY });
      const previousFeed = queryClient.getQueryData<LegacyFeedResponse>(FEED_QUERY_KEY);

      queryClient.setQueryData<LegacyFeedResponse>(FEED_QUERY_KEY, (current) => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          posts: current.posts.filter((post) => post.id !== postId),
        };
      });

      return { previousFeed };
    },
    onError: (_error, _postId, context) => {
      if (context?.previousFeed) {
        queryClient.setQueryData(FEED_QUERY_KEY, context.previousFeed);
      }
      toast.error("The post could not be deleted.");
    },
    onSuccess: () => {
      toast.success("Post deleted.");
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: FEED_QUERY_KEY });
    },
  });
}
