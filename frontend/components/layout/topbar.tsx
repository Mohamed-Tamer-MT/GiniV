import Link from "next/link";
import { Plus, Sparkles } from "lucide-react";

import type { User } from "@/lib/api/contracts";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

export function Topbar({ user }: { user: User }) {
  const headline = user.display_name ? `Welcome back, ${user.display_name}` : "Welcome back";

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-background/78 py-4 backdrop-blur-xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">{headline}</p>
          <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-accent" />
            Premium MVP now, scalable media platform next.
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button asChild variant="accent">
            <Link href="/create">
              <Plus className="h-4 w-4" />
              New post
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
