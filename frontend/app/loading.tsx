import { SiteLogo } from "@/components/shared/site-logo";

export default function RootLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="surface-panel flex w-full max-w-md flex-col items-center gap-5 p-8 text-center">
        <SiteLogo />
        <div className="space-y-2">
          <div className="h-2 w-28 animate-pulse rounded-full bg-muted" />
          <p className="text-sm text-muted-foreground">
            Loading the giniV media surface and session shell.
          </p>
        </div>
      </div>
    </div>
  );
}
