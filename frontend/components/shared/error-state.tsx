import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ErrorState({
  icon: Icon,
  title,
  description,
  onRetry,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  onRetry?: () => void;
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-5 pb-0">
        <div className="flex h-14 w-14 items-center justify-center rounded-[1.4rem] bg-destructive/10 text-destructive">
          <Icon className="h-6 w-6" />
        </div>
        <div className="space-y-2">
          <CardTitle>{title}</CardTitle>
          <p className="max-w-xl text-sm leading-7 text-muted-foreground">{description}</p>
        </div>
      </CardHeader>
      {onRetry ? (
        <CardContent className="pt-6">
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        </CardContent>
      ) : null}
    </Card>
  );
}
