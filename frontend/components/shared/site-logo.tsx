import Link from "next/link";
import type { Route } from "next";

import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/shared/brand-mark";

export function SiteLogo({
  href = "/",
  className,
}: {
  href?: Route;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-3", className)}>
      <BrandMark />
      <span className="flex flex-col">
        <span className="font-display text-2xl tracking-[-0.05em] text-foreground">
          giniV
        </span>
        <span className="-mt-1 text-[0.62rem] uppercase tracking-[0.32em] text-muted-foreground">
          AI-native media
        </span>
      </span>
    </Link>
  );
}
