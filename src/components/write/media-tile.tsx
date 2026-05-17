"use client";

import { Loader2, RotateCcw, Trash2 } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { UploadItem } from "@/hooks/use-media-upload";
import { cn } from "@/lib/utils";

type MediaTileProps = {
  item: UploadItem;
  onRemove: () => void;
  onRetry?: () => void;
};

export function MediaTile({ item, onRemove, onRetry }: MediaTileProps) {
  const src = item.remoteUrl ?? item.previewUrl;
  const isUploading =
    item.status === "uploading" || item.status === "queued";
  const showProgress = item.kind === "video" && isUploading;

  return (
    <div
      className={cn(
        "group relative aspect-square overflow-hidden rounded-xl border border-border/60 bg-muted/30",
        item.status === "failed" && "border-destructive/50",
      )}
    >
      {src && item.kind === "image" ? (
        <Image
          src={src}
          alt=""
          fill
          className="object-cover"
          unoptimized={src.startsWith("blob:")}
        />
      ) : null}

      {src && item.kind === "video" ? (
        <video
          src={src}
          className="h-full w-full object-cover"
          muted
          playsInline
          preload="metadata"
        />
      ) : null}

      {!src ? (
        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
          …
        </div>
      ) : null}

      {isUploading ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/70 backdrop-blur-[2px]">
          <Loader2 className="size-8 animate-spin text-primary" />
          {showProgress ? (
            <Progress value={item.progress} className="mx-4 w-[calc(100%-2rem)]" />
          ) : null}
          <span className="text-xs text-muted-foreground">
            {item.progress > 0 ? `${item.progress}%` : "Đang tải…"}
          </span>
        </div>
      ) : null}

      {item.status === "failed" ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-destructive/20 p-2 text-center">
          <p className="text-xs text-destructive">{item.error ?? "Lỗi"}</p>
          {onRetry ? (
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              <RotateCcw className="size-3" />
              Thử lại
            </Button>
          ) : null}
        </div>
      ) : null}

      <Button
        type="button"
        size="icon-sm"
        variant="secondary"
        className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
        onClick={onRemove}
        aria-label="Xóa"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}
