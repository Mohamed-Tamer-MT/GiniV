import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/auth/server";

export default async function ProfilePage() {
  const user = await requireUser();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Profile shell"
        title="Identity, authorship, and creator presence have a deliberate home."
        description="This release anchors the account surface with accurate session data while leaving room for profile posts, follows, creator insights, and audience growth without route churn."
      />

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-6">
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
                  Account
                </p>
                <h2 className="mt-3 font-display text-4xl tracking-[-0.05em] text-foreground">
                  {user.display_name || user.email}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
              </div>
              <Badge variant="outline">{user.role}</Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-[1.5rem] bg-muted/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Handle</p>
                <p className="mt-3 text-sm font-medium text-foreground">
                  {user.handle || "Reserved for future public profiles"}
                </p>
              </div>
              <div className="rounded-[1.5rem] bg-muted/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Bio</p>
                <p className="mt-3 text-sm font-medium text-foreground">
                  {user.bio || "Short creator bios can live here next."}
                </p>
              </div>
              <div className="rounded-[1.5rem] bg-muted/70 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Public profile</p>
                <p className="mt-3 text-sm font-medium text-foreground">Staged, not faked</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Expansion path
          </p>
          <ul className="mt-5 space-y-4 text-sm leading-7 text-muted-foreground">
            <li>Profile posts can be sourced once the backend exposes user-centric post queries.</li>
            <li>Follow states and audience summaries fit naturally into this panel layout.</li>
            <li>Creator analytics can live beside identity without crowding the feed experience.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
