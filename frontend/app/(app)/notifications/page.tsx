import { PageHeader } from "@/components/shared/page-header";
import { PlaceholderPanel } from "@/features/placeholders/components/placeholder-panel";

export default function NotificationsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Notifications"
        title="Activity is intentionally empty until the product can say something real."
        description="The shell is here because serious products plan for activity streams early, but the UI refuses to simulate engagement that the backend does not yet emit for this flow."
      />
      <PlaceholderPanel
        title="Notification delivery is the next social layer."
        description="The surrounding navigation, layout density, and responsive treatment are already tuned for a richer inbox when comments, likes, follows, and moderation alerts go live."
        bullets={[
          "Route is reserved for `/v1/notifications` integration.",
          "Supports future filters like unread, mentions, and system alerts.",
          "Designed for quiet empty states instead of fake activity.",
        ]}
      />
    </div>
  );
}
