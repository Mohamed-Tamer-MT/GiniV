import { Sparkles } from "lucide-react";

import { Card } from "@/components/ui/card";

export function PlaceholderPanel({
  title,
  description,
  bullets,
}: {
  title: string;
  description: string;
  bullets: string[];
}) {
  return (
    <Card className="p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-[1.35rem] bg-accent/10 text-accent">
        <Sparkles className="h-5 w-5" />
      </div>
      <h2 className="mt-5 font-display text-3xl tracking-[-0.05em] text-foreground">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">{description}</p>
      <ul className="mt-6 space-y-3 text-sm leading-7 text-muted-foreground">
        {bullets.map((bullet) => (
          <li key={bullet} className="rounded-[1.2rem] bg-muted/70 px-4 py-3">
            {bullet}
          </li>
        ))}
      </ul>
    </Card>
  );
}
