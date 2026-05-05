import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-5 pb-0">
        <div className="flex h-14 w-14 items-center justify-center rounded-[1.4rem] bg-accent/10 text-accent">
          <Icon className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <CardTitle>{title}</CardTitle>
          <p className="max-w-xl text-sm leading-7 text-muted-foreground">{description}</p>
        </div>
      </CardHeader>
      {action ? <CardContent className="pt-6">{action}</CardContent> : null}
    </Card>
  );
}
