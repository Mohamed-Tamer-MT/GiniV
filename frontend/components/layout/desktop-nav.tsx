"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Bookmark,
  Home,
  PlusSquare,
  Settings2,
  UserRound,
} from "lucide-react";

import { primaryNavigation } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const navIcons = {
  "/feed": Home,
  "/create": PlusSquare,
  "/saved": Bookmark,
  "/notifications": Bell,
  "/profile": UserRound,
  "/settings": Settings2,
} as const;

export function DesktopNav() {
  const pathname = usePathname();

  return (
    <nav className="space-y-2">
      {primaryNavigation.map((item) => {
        const Icon = navIcons[item.href];
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-[1.4rem] px-4 py-3 transition-colors",
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
            <div className="min-w-0">
              <div className="text-sm font-medium">{item.label}</div>
              <div
                className={cn(
                  "truncate text-xs",
                  active ? "text-primary-foreground/70" : "text-muted-foreground",
                )}
              >
                {item.description}
              </div>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
