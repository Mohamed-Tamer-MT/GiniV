import { ArrowUpRight } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { getFeedForSession } from "@/lib/api/server";
import { FeedPageClient } from "@/features/feed/components/feed-page-client";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const initialFeed = await getFeedForSession();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Home feed"
        title="A media-first timeline that feels built for creators, not demos."
        description="Your current MVP feed now lives inside a resilient product surface with proper empty states, optimistic deletion, polished loading behavior, and room to grow into discovery."
        action={
          <Button asChild variant="outline">
            <a href="/create">
              Publish
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </Button>
        }
      />
      <FeedPageClient initialFeed={initialFeed} />
    </div>
  );
}
