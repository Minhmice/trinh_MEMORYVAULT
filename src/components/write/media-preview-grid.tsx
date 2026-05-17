"use client";

import { MediaTile } from "@/components/write/media-tile";
import type { UploadItem } from "@/hooks/use-media-upload";

const ROTATIONS = [-4, 3, -2, 5, -3, 2];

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
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {items.map((item, i) => (
        <MediaTile
          key={item.localId}
          item={item}
          rotate={ROTATIONS[i % ROTATIONS.length]}
          onRemove={() => onRemove(item.localId)}
          onRetry={
            item.status === "failed" ? () => onRetry(item.localId) : undefined
          }
        />
      ))}
    </div>
  );
}
