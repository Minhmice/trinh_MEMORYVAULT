"use client";

import { ImagePlus } from "lucide-react";
import { useRef } from "react";
import { MediaPreviewGrid } from "@/components/write/media-preview-grid";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ACCEPT_MEDIA } from "@/lib/write/constants";
import type { UploadItem } from "@/hooks/use-media-upload";

type UploadPanelProps = {
  items: UploadItem[];
  disabled?: boolean;
  onFilesSelected: (files: FileList) => void;
  onRemove: (localId: string) => void;
  onRetry: (localId: string) => void;
};

export function UploadPanel({
  items,
  disabled,
  onFilesSelected,
  onRemove,
  onRetry,
}: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold">Ảnh & video</CardTitle>
        <p className="text-sm text-muted-foreground">
          Chọn nhiều file cùng lúc. Ảnh tối đa 10MB, video tối đa 100MB.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div
          className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border/80 bg-muted/20 px-6 py-10 text-center"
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
        >
          <ImagePlus className="size-10 text-primary/80" />
          <div className="space-y-1">
            <p className="text-sm font-medium">Kéo thả hoặc chọn file</p>
            <p className="text-xs text-muted-foreground">
              JPG, PNG, WebP, HEIC · MP4, MOV, WebM
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            Chọn ảnh / video
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT_MEDIA}
            multiple
            className="sr-only"
            disabled={disabled}
            onChange={(e) => {
              if (e.target.files?.length) {
                onFilesSelected(e.target.files);
              }
              e.target.value = "";
            }}
          />
        </div>

        <MediaPreviewGrid items={items} onRemove={onRemove} onRetry={onRetry} />
      </CardContent>
    </Card>
  );
}
