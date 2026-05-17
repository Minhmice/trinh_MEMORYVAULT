"use client";

import { UploadPanel } from "@/components/write/upload-panel";
import { Button } from "@/components/ui/button";
import { useMemoryFunnel } from "@/components/memory/funnel-provider";
import { uploadCopy } from "@/lib/mock";

export function PanelUpload() {
  const {
    items,
    enqueueFiles,
    removeItem,
    retryItem,
    isReady,
    hasUploading,
  } = useMemoryFunnel();

  return (
    <div className="flex h-full w-full max-w-2xl flex-col justify-center">
      <p className="mb-4 text-sm font-medium tracking-[0.2em] text-primary uppercase">
        {uploadCopy.eyebrow}
      </p>
      <h2 className="mb-6 text-3xl font-semibold tracking-tight sm:text-4xl">
        {uploadCopy.title}
      </h2>

      <UploadPanel
        items={items}
        disabled={!isReady || hasUploading}
        onFilesSelected={enqueueFiles}
        onRemove={(id) => void removeItem(id)}
        onRetry={retryItem}
      />

      <p className="mt-6 text-center">
        <Button type="button" variant="ghost" className="text-muted-foreground">
          {uploadCopy.skip}
        </Button>
      </p>
    </div>
  );
}
