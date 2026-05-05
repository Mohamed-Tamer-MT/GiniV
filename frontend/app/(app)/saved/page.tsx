import { PageHeader } from "@/components/shared/page-header";
import { PlaceholderPanel } from "@/features/placeholders/components/placeholder-panel";

export default function SavedPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Saved posts"
        title="Bookmarks belong in the product model, even before the polished surface ships."
        description="The backend already has the social domain to support saved content. This page keeps the IA honest without faking data that does not exist yet."
      />
      <PlaceholderPanel
        title="Saved collections are staged for the next release."
        description="When bookmark interactions are promoted into the UI, this surface can evolve into collections, private boards, and creator reference folders without changing route structure."
        bullets={[
          "Planned tie-in with the existing backend bookmark model.",
          "Ready for collection grouping and semantic retrieval later.",
          "No fabricated counters or placeholder activity streams.",
        ]}
      />
    </div>
  );
}
