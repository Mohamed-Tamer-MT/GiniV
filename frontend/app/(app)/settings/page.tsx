import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { serverEnv } from "@/lib/env";
import { requireUser } from "@/lib/auth/server";

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Settings"
        title="Operational controls should feel quiet, clear, and trustworthy."
        description="This shell focuses on current account context and runtime wiring while leaving room for privacy, notifications, moderation preferences, and AI controls later."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Session
          </p>
          <div className="mt-5 space-y-4 text-sm text-muted-foreground">
            <p>
              Signed in as <span className="font-medium text-foreground">{user.email}</span>
            </p>
            <p>
              Role <span className="font-medium text-foreground">{user.role}</span>
            </p>
            <p>
              Theme mode is available directly from the sidebar and top bar for fast access.
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Runtime
          </p>
          <div className="mt-5 space-y-4 text-sm text-muted-foreground">
            <p>
              API base URL:
              <span className="mt-1 block rounded-2xl bg-muted px-3 py-2 font-mono text-xs text-foreground">
                {serverEnv.API_BASE_URL}
              </span>
            </p>
            <p>
              Session cookie lifetime:
              <span className="ml-2 font-medium text-foreground">
                {serverEnv.SESSION_COOKIE_MAX_AGE_SECONDS} seconds
              </span>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
