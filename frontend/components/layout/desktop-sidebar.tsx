import { Sparkles } from "lucide-react";

import type { User } from "@/lib/api/contracts";
import { getInitials } from "@/lib/utils";
import { DesktopNav } from "@/components/layout/desktop-nav";
import { LogoutButton } from "@/components/layout/logout-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SiteLogo } from "@/components/shared/site-logo";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function DesktopSidebar({ user }: { user: User }) {
  return (
    <div className="sticky top-4 flex h-[calc(100vh-2rem)] flex-col gap-4">
      <Card className="space-y-6 p-5">
        <div className="flex items-start justify-between gap-4">
          <SiteLogo />
          <ThemeToggle />
        </div>
        <div className="rounded-[1.6rem] bg-muted/70 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
            <Sparkles className="h-4 w-4 text-accent" />
            AI-native roadmap
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            The foundation is ready for recommendations, semantic discovery, and moderation
            workflows without reshaping the app shell later.
          </p>
        </div>
        <DesktopNav />
      </Card>

      <Card className="mt-auto p-5">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>{getInitials(user.display_name || user.email)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {user.display_name || user.email}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <Badge variant="outline">{user.role}</Badge>
          <LogoutButton />
        </div>
      </Card>
    </div>
  );
}
