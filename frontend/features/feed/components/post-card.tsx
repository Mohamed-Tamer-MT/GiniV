"use client";

import { useState } from "react";
import { Calendar, PlayCircle, Trash2 } from "lucide-react";

import type { LegacyFeedPost } from "@/lib/api/contracts";
import {
  formatCalendarDate,
  formatRelativeTimestamp,
  getInitials,
} from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function PostCard({
  post,
  isDeleting,
  onDelete,
}: {
  post: LegacyFeedPost;
  isDeleting: boolean;
  onDelete: (postId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const caption = post.caption?.trim() ?? "";
  const canExpand = caption.length > 180;
  const visibleCaption = !canExpand || expanded ? caption : `${caption.slice(0, 180)}...`;

  return (
    <Card className="overflow-hidden p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>{getInitials(post.email)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium text-foreground">{post.email}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{formatRelativeTimestamp(post.created_at)}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatCalendarDate(post.created_at)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={post.file_type === "video" ? "accent" : "outline"}>
            {post.file_type}
          </Badge>
          {post.is_owner ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Delete post"
              disabled={isDeleting}
              onClick={() => {
                if (window.confirm("Delete this post? This action cannot be undone.")) {
                  onDelete(post.id);
                }
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-[1.7rem] border border-border/70 bg-muted/50">
        {post.file_type === "image" ? (
          <img
            src={post.url}
            alt={caption || `Post from ${post.email}`}
            className="aspect-[4/5] w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="relative bg-black">
            <video
              className="aspect-video w-full object-cover"
              controls
              playsInline
              preload="metadata"
            >
              <source src={post.url} />
            </video>
            <div className="pointer-events-none absolute left-3 top-3">
              <Badge variant="outline" className="border-white/20 bg-black/50 text-white">
                <PlayCircle className="mr-1 h-3.5 w-3.5" />
                Video
              </Badge>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {caption ? (
          <div className="space-y-2">
            <p className="text-sm leading-7 text-foreground">{visibleCaption}</p>
            {canExpand ? (
              <button
                type="button"
                className="text-sm font-medium text-accent"
                onClick={() => setExpanded((value) => !value)}
              >
                {expanded ? "Show less" : "Read more"}
              </button>
            ) : null}
          </div>
        ) : (
          <p className="text-sm italic text-muted-foreground">No caption added.</p>
        )}
        <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
          {post.file_name}
        </p>
      </div>
    </Card>
  );
}
