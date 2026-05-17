"use client";

import { Loader2, Play, RotateCcw, Trash2 } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { UploadItem } from "@/hooks/use-media-upload";
import { getFileExtension } from "@/lib/write/validation";
import { cn, normalizeMediaSrc } from "@/lib/utils";

type MediaTileProps = {
  item: UploadItem;
  onRemove: () => void;
  onRetry?: () => void;
  rotate?: number;
};

export function MediaTile({ item, onRemove, onRetry, rotate = 0 }: MediaTileProps) {
  const src = normalizeMediaSrc(item.remoteUrl ?? item.previewUrl);
  const isUploading =
    item.status === "uploading" || item.status === "queued";
  const showProgress = item.kind === "video" && isUploading;
  const heicExt = item.fileName ? getFileExtension(item.fileName) : "";
  const showHeicPlaceholder =
    item.kind === "image" &&
    !src &&
    (item.heicPreviewFailed || heicExt === ".heic" || heicExt === ".heif");

  return (
    <div className="group relative" style={{ rotate: `${rotate}deg` }}>
      <div
        className={cn(
          "overflow-hidden rounded-sm bg-[#f5f0e6] p-1.5 shadow-lg ring-1 ring-black/10",
          item.status === "failed" && "ring-destructive/40",
        )}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          {src && item.kind === "image" ? (
            <Image
              src={src}
              alt=""
              fill
              className="object-cover"
              unoptimized={src.startsWith("blob:")}
            />
          ) : null}

          {src && item.kind === "video" && !isUploading ? (
            <>
              <video
                src={src}
                className="h-full w-full object-cover"
                muted
                playsInline
                preload="metadata"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-fc-black/25">
                <span className="flex size-10 items-center justify-center rounded-full bg-fc-black/60 ring-1 ring-white/20">
                  <Play className="size-5 fill-white text-white" />
                </span>
              </span>
            </>
          ) : null}

          {showHeicPlaceholder ? (
            <div className="flex h-full min-h-[100px] flex-col items-center justify-center gap-1 bg-[#ebe6dc] px-2 text-center text-xs font-medium text-fc-black/55">
              <span>HEIC</span>
              <span className="text-[0.6rem] font-normal text-fc-black/45">
                Sẽ gửi bình thường
              </span>
            </div>
          ) : null}

          {!src && !showHeicPlaceholder ? (
            <div className="flex h-full min-h-[100px] items-center justify-center text-xs text-fc-black/40">
              …
            </div>
          ) : null}

          {isUploading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#f5f0e6]/90">
              <Loader2 className="size-7 animate-spin text-primary" />
              {showProgress ? (
                <Progress
                  value={item.progress}
                  className="mx-3 w-[calc(100%-1.5rem)]"
                />
              ) : null}
              <span className="text-[0.65rem] text-fc-black/60">
                {item.progress > 0 ? `${item.progress}%` : "Đang tải…"}
              </span>
            </div>
          ) : null}

          {item.status === "failed" ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-destructive/15 p-2 text-center">
              <p className="text-[0.65rem] text-destructive">{item.error ?? "Lỗi"}</p>
              {onRetry ? (
                <Button type="button" size="sm" variant="outline" onClick={onRetry}>
                  <RotateCcw className="size-3" />
                  Thử lại
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>

        <Button
          type="button"
          size="icon-sm"
          variant="secondary"
          className="absolute -top-1 -right-1 z-10 size-7 opacity-0 shadow-md transition-opacity group-hover:opacity-100 focus:opacity-100"
          onClick={onRemove}
          aria-label="Bỏ ảnh này"
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
