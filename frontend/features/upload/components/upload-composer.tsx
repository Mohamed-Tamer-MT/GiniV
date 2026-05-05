"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Film, ImagePlus, UploadCloud } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { clientEnv } from "@/lib/env";
import { getErrorMessage } from "@/lib/api/fetcher";
import {
  uploadFormSchema,
  type UploadFormValues,
  validateUploadFile,
} from "@/lib/forms/schemas";
import { formatFileSize } from "@/lib/utils";
import { useUploadPost } from "@/features/upload/hooks/use-upload";

export function UploadComposer() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadMutation = useUploadPost();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      caption: "",
    },
  });

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const fileMeta = useMemo(() => {
    if (!selectedFile) {
      return null;
    }

    return `${selectedFile.type.startsWith("video/") ? "Video" : "Image"} · ${formatFileSize(selectedFile.size)}`;
  }, [selectedFile]);

  function updateFile(file: File | null) {
    const validationMessage = validateUploadFile(file);
    setFileError(validationMessage);
    setSelectedFile(validationMessage ? null : file);
  }

  const submit = form.handleSubmit(async (values) => {
    const validationMessage = validateUploadFile(selectedFile);

    if (validationMessage || !selectedFile) {
      setFileError(validationMessage);
      return;
    }

    setProgress(0);

    try {
      await uploadMutation.mutateAsync({
        file: selectedFile,
        caption: values.caption,
        onProgress: setProgress,
      });
      form.reset();
      setSelectedFile(null);
      setPreviewUrl(null);
      setFileError(null);
      router.push("/feed");
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error, "Upload failed."));
    } finally {
      setProgress(0);
    }
  });

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
      <Card className="overflow-hidden p-5">
        <div
          role="button"
          tabIndex={0}
          className={`rounded-[1.9rem] border border-dashed p-5 transition-colors ${
            dragging
              ? "border-accent bg-accent/8"
              : "border-border/80 bg-background/70 hover:border-accent/60"
          }`}
          onClick={() => fileInputRef.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragging(false);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            updateFile(event.dataTransfer.files[0] ?? null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*,video/*"
            onChange={(event) => updateFile(event.target.files?.[0] ?? null)}
          />

          {previewUrl ? (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-[1.7rem] border border-border/70 bg-muted/40">
                {selectedFile?.type.startsWith("video/") ? (
                  <video
                    src={previewUrl}
                    controls
                    playsInline
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  <img
                    src={previewUrl}
                    alt={selectedFile?.name || "Upload preview"}
                    className="aspect-[4/5] w-full object-cover"
                  />
                )}
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{selectedFile?.name}</p>
                  <p className="text-sm text-muted-foreground">{fileMeta}</p>
                </div>
                <Button variant="outline" type="button" onClick={() => fileInputRef.current?.click()}>
                  Replace
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[420px] flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-[1.6rem] bg-accent/10 text-accent">
                <UploadCloud className="h-7 w-7" />
              </div>
              <h2 className="mt-6 font-display text-4xl tracking-[-0.05em] text-foreground">
                Drop media here
              </h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
                Drag in a photo or video, or click to browse your device. Validation happens before
                upload, and progress is tracked once publishing starts.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-2">
                  <ImagePlus className="h-4 w-4" />
                  Images
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-2">
                  <Film className="h-4 w-4" />
                  Videos
                </span>
              </div>
            </div>
          )}
        </div>

        {fileError ? <p className="mt-4 text-sm text-destructive">{fileError}</p> : null}
      </Card>

      <Card className="p-6">
        <form className="space-y-6" onSubmit={submit}>
          <div className="space-y-2">
            <span className="editorial-kicker">Publishing</span>
            <h2 className="font-display text-4xl tracking-[-0.05em] text-foreground">
              Compose the post
            </h2>
            <p className="text-sm leading-7 text-muted-foreground">
              Keep the caption concise and let the media carry the narrative.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="caption">Caption</Label>
            <Textarea
              id="caption"
              placeholder="Write a short caption that adds context without crowding the media."
              {...form.register("caption")}
            />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{form.formState.errors.caption?.message || "Optional but encouraged."}</span>
              <span>{form.watch("caption").length}/280</span>
            </div>
          </div>

          <div className="rounded-[1.6rem] bg-muted/70 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Upload constraints</p>
            <p className="mt-2">
              Maximum file size: {clientEnv.NEXT_PUBLIC_MAX_UPLOAD_SIZE_MB} MB. Supported types:
              images and videos accepted by the FastAPI backend.
            </p>
          </div>

          {uploadMutation.isPending ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Uploading media</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} />
            </div>
          ) : null}

          <Button
            type="submit"
            size="lg"
            variant="accent"
            className="w-full"
            disabled={uploadMutation.isPending}
          >
            {uploadMutation.isPending ? "Publishing..." : "Publish post"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
