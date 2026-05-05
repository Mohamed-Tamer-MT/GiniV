import type { ReactNode } from "react";

import type { User } from "@/lib/api/contracts";
import { DesktopSidebar } from "@/components/layout/desktop-sidebar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { Topbar } from "@/components/layout/topbar";

export function AppShell({
  user,
  children,
}: {
  user: User;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-[1600px] gap-6 px-4 pb-28 pt-4 lg:px-6">
        <aside className="hidden w-[320px] shrink-0 lg:block">
          <DesktopSidebar user={user} />
        </aside>
        <div className="min-w-0 flex-1">
          <Topbar user={user} />
          <main className="py-6">{children}</main>
        </div>
      </div>
      <MobileBottomNav />
    </div>
  );
}
