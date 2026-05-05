"use client";

import Link from "next/link";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { Bell, Bookmark, Home, PlusSquare, UserRound } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "/feed", label: "Feed", icon: Home },
  { href: "/create", label: "Create", icon: PlusSquare },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/notifications", label: "Alerts", icon: Bell },
  { href: "/profile", label: "Profile", icon: UserRound },
] satisfies ReadonlyArray<{ href: Route; label: string; icon: typeof Home }>;

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/92 px-4 py-3 backdrop-blur-xl lg:hidden">
      <nav className="mx-auto grid max-w-xl grid-cols-5 gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[0.68rem] font-medium transition-colors",
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
