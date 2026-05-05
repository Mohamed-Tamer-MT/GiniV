import { PageHeader } from "@/components/shared/page-header";
import { UploadComposer } from "@/features/upload/components/upload-composer";

export default function CreatePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Create post"
        title="Publish a post with confidence, not friction."
        description="The upload experience is drag-and-drop friendly, validates media before it leaves the browser, and keeps the feedback loop clear from preview to published state."
      />
      <UploadComposer />
    </div>
  );
}
