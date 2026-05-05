import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  className,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <section className={cn("space-y-5", className)}>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl space-y-4">
          <span className="editorial-kicker">{eyebrow}</span>
          <div className="space-y-3">
            <h1 className="font-display text-4xl leading-none tracking-[-0.05em] text-balance text-foreground sm:text-5xl">
              {title}
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              {description}
            </p>
          </div>
        </div>
        {action}
      </div>
      <div className="hairline" />
    </section>
  );
}
