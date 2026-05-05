"use client";

import Link from "next/link";
import { AlertTriangle, ImagePlus } from "lucide-react";

import type { LegacyFeedResponse } from "@/lib/api/contracts";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { FeedSkeleton } from "@/features/feed/components/feed-skeleton";
import { PostCard } from "@/features/feed/components/post-card";
import { useDeletePost, useFeed } from "@/features/feed/hooks/use-feed";

export function FeedPageClient({
  initialFeed,
}: {
  initialFeed?: LegacyFeedResponse | null;
}) {
  const feedQuery = useFeed(initialFeed);
  const deleteMutation = useDeletePost();

  if (feedQuery.isPending && !feedQuery.data) {
    return (
      <div className="grid gap-4 xl:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <FeedSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (feedQuery.isError) {
    return (
      <ErrorState
        icon={AlertTriangle}
        title="The feed is unavailable."
        description="giniV could not load the current feed from the backend. Retry the request or verify the API is running."
        onRetry={() => void feedQuery.refetch()}
      />
    );
  }

  if (!feedQuery.data || feedQuery.data.posts.length === 0) {
    return (
      <EmptyState
        icon={ImagePlus}
        title="There is nothing in the feed yet."
        description="The first meaningful state for a social product is an honest empty state. Publish an image or video to seed the timeline."
        action={
          <Button asChild variant="accent">
            <Link href="/create">Create the first post</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {feedQuery.data.posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          isDeleting={deleteMutation.isPending && deleteMutation.variables === post.id}
          onDelete={(postId) => deleteMutation.mutate(postId)}
        />
      ))}
    </div>
  );
}
