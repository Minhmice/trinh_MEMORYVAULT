"use client";

import { UploadPanel } from "@/components/write/upload-panel";
import { Button } from "@/components/ui/button";
import { useMemoryFunnel } from "@/components/memory/funnel-provider";
import { getStepById, PREVIEW_STEP_INDEX } from "@/lib/memory/steps";
import { PANEL_IDS } from "@/lib/constants";
import { uploadCopy } from "@/lib/mock";

export function PanelUpload() {
  const {
    items,
    enqueueFiles,
    removeItem,
    retryItem,
    isReady,
    hasUploading,
    uploadInlineError,
    isSelectingFiles,
    scrollToStep,
  } = useMemoryFunnel();

  const step = getStepById(PANEL_IDS.UPLOAD);

  return (
    <div className="mx-auto flex h-full w-full max-w-2xl flex-col justify-center">
      <h2 className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl">
        {step.panelTitle}
      </h2>

      <UploadPanel
        items={items}
        disabled={!isReady || hasUploading}
        isSelecting={isSelectingFiles}
        inlineError={uploadInlineError}
        onFilesSelected={enqueueFiles}
        onRemove={(id) => void removeItem(id)}
        onRetry={retryItem}
      />

      <p className="mt-8 text-center">
        <Button
          type="button"
          variant="ghost"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => scrollToStep(PREVIEW_STEP_INDEX)}
        >
          {uploadCopy.skip}
        </Button>
      </p>
    </div>
  );
}
