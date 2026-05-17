"use client";

import { MediaTile } from "@/components/write/media-tile";
import type { UploadItem } from "@/hooks/use-media-upload";

type MediaPreviewGridProps = {
  items: UploadItem[];
  onRemove: (localId: string) => void;
  onRetry: (localId: string) => void;
};

export function MediaPreviewGrid({
  items,
  onRemove,
  onRetry,
}: MediaPreviewGridProps) {
  if (items.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {items.map((item) => (
        <MediaTile
          key={item.localId}
          item={item}
          onRemove={() => onRemove(item.localId)}
          onRetry={
            item.status === "failed" ? () => onRetry(item.localId) : undefined
          }
        />
      ))}
    </div>
  );
}
