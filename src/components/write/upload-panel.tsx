"use client";

import { ImagePlus, Loader2 } from "lucide-react";
import { useRef } from "react";
import { MediaPreviewGrid } from "@/components/write/media-preview-grid";
import { ACCEPT_MEDIA } from "@/lib/write/constants";
import { uploadCopy } from "@/lib/mock";
import type { UploadItem } from "@/hooks/use-media-upload";
import { cn } from "@/lib/utils";

type UploadPanelProps = {
  items: UploadItem[];
  disabled?: boolean;
  isSelecting?: boolean;
  inlineError?: string | null;
  onFilesSelected: (files: FileList) => void;
  onRemove: (localId: string) => void;
  onRetry: (localId: string) => void;
};

export function UploadPanel({
  items,
  disabled,
  isSelecting,
  inlineError,
  onFilesSelected,
  onRemove,
  onRetry,
}: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="flex flex-col gap-5">
      <button
        type="button"
        disabled={disabled || isSelecting}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (disabled || !e.dataTransfer.files.length) return;
          onFilesSelected(e.dataTransfer.files);
        }}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-3 rounded-2xl border px-6 py-10 text-center transition-all",
          inlineError
            ? "border-destructive/40 bg-destructive/5"
            : "border-primary/25 bg-card/30 hover:border-primary/50 hover:bg-primary/5 hover:shadow-[0_0_40px_-12px_var(--primary)]",
          "disabled:pointer-events-none disabled:opacity-50",
        )}
      >
        {isSelecting ? (
          <Loader2 className="size-10 animate-spin text-primary" aria-hidden />
        ) : (
          <ImagePlus className="size-10 text-primary/90" aria-hidden />
        )}
        <p className="text-base font-medium">
          {isSelecting ? uploadCopy.selecting : uploadCopy.vaultSlotCta}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_MEDIA}
          multiple
          className="sr-only"
          disabled={disabled || isSelecting}
          onChange={(e) => {
            if (e.target.files?.length) {
              onFilesSelected(e.target.files);
            }
            e.target.value = "";
          }}
        />
      </button>

      {inlineError ? (
        <p className="text-sm text-destructive" role="alert">
          {inlineError}
        </p>
      ) : null}

      {items.length > 0 ? (
        <>
          <p className="text-center text-sm text-muted-foreground">
            {uploadCopy.afterUploadCaption}
          </p>
          <MediaPreviewGrid items={items} onRemove={onRemove} onRetry={onRetry} />
        </>
      ) : null}
    </div>
  );
}
