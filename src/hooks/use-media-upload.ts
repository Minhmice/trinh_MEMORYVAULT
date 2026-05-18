"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  completeMediaUpload,
  deleteMedia,
  failMediaUpload,
  prepareMediaUpload,
  type MediaSummary,
} from "@/lib/write/actions";
import { UPLOAD_CONCURRENCY } from "@/lib/write/constants";
import { uploadErrors } from "@/lib/mock";
import { createPreviewUrl } from "@/lib/write/heic-preview";
import { uploadMediaViaApi } from "@/lib/write/upload-client";
import { resolveFileMedia } from "@/lib/write/validation";

export type UploadItem = {
  localId: string;
  file?: File;
  fileName?: string;
  mimeType?: string;
  kind: "image" | "video";
  status: "queued" | "uploading" | "ready" | "failed";
  progress: number;
  previewUrl?: string;
  heicPreviewFailed?: boolean;
  remoteUrl?: string;
  mediaId?: string;
  error?: string;
};

function summaryToItem(row: MediaSummary): UploadItem {
  return {
    localId: row.id,
    mediaId: row.id,
    kind: row.mediaType,
    status:
      row.uploadStatus === "ready"
        ? "ready"
        : row.uploadStatus === "failed"
          ? "failed"
          : "uploading",
    progress: row.uploadStatus === "ready" ? 100 : 0,
    remoteUrl: row.mediaUrl ?? undefined,
  };
}

export function useMediaUpload(
  memoryId: string | null,
  clientDraftKey: string,
  initialMedia: MediaSummary[] = [],
) {
  const [items, setItems] = useState<UploadItem[]>(() =>
    initialMedia.map(summaryToItem),
  );
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const itemsRef = useRef(items);
  const queueRef = useRef<UploadItem[]>([]);
  const activeRef = useRef(0);
  const processQueueRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const patchItem = useCallback((localId: string, patch: Partial<UploadItem>) => {
    setItems((prev) => {
      const next = prev.map((item) =>
        item.localId === localId ? { ...item, ...patch } : item,
      );
      itemsRef.current = next;
      return next;
    });
  }, []);

  const countByKind = useCallback((kind: "image" | "video") => {
    return itemsRef.current.filter(
      (i) => i.kind === kind && i.status !== "failed",
    ).length;
  }, []);

  const processQueue = useCallback(async () => {
    if (!memoryId) return;

    while (
      activeRef.current < UPLOAD_CONCURRENCY &&
      queueRef.current.length > 0
    ) {
      const job = queueRef.current.shift();
      if (!job?.file) continue;

      activeRef.current += 1;
      const { localId, file } = job;
      let mediaId: string | undefined;

      try {
        const resolved =
          job.mimeType && job.kind
            ? { kind: job.kind, mimeType: job.mimeType }
            : resolveFileMedia({ fileName: file.name, mimeType: file.type });

        if (!resolved) throw new Error(uploadErrors.invalidType);

        patchItem(localId, {
          status: "uploading",
          progress: 0,
          kind: resolved.kind,
          mimeType: resolved.mimeType,
        });

        const prepared = await prepareMediaUpload({
          memoryId,
          clientDraftKey,
          fileName: file.name,
          mimeType: resolved.mimeType,
          fileSize: file.size,
          imageCount: countByKind("image"),
          videoCount: countByKind("video"),
        });

        if (!prepared.ok) {
          throw new Error(prepared.error);
        }

        mediaId = prepared.data.mediaId;
        const { bucket, storagePath } = prepared.data;
        patchItem(localId, { mediaId });

        await uploadMediaViaApi(
          {
            file,
            memoryId,
            clientDraftKey,
            mediaId,
            bucket,
            storagePath,
            mimeType: resolved.mimeType,
          },
          (percent) => {
            patchItem(localId, { progress: percent });
          },
        );

        const completed = await completeMediaUpload({
          memoryId,
          clientDraftKey,
          mediaId,
          bucket,
          storagePath,
        });

        if (!completed.ok) {
          throw new Error(completed.error);
        }

        patchItem(localId, {
          status: "ready",
          progress: 100,
          remoteUrl: completed.data.publicUrl,
        });
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Gửi ảnh thất bại. Thử lại nhé.";
        if (mediaId) {
          void failMediaUpload({ memoryId, clientDraftKey, mediaId });
        }
        patchItem(localId, { status: "failed", error: message });
      } finally {
        activeRef.current -= 1;
      }
    }

    if (queueRef.current.length > 0 && activeRef.current < UPLOAD_CONCURRENCY) {
      void processQueueRef.current?.();
    }
  }, [memoryId, clientDraftKey, countByKind, patchItem]);

  useEffect(() => {
    processQueueRef.current = processQueue;
  }, [processQueue]);

  const enqueueFiles = useCallback(
    async (files: FileList | File[]) => {
      if (!memoryId) return;

      setIsSelecting(true);
      setInlineError(null);

      const list = Array.from(files);
      const newItems: UploadItem[] = [];
      const errors: string[] = [];

      for (const file of list) {
        const resolved = resolveFileMedia({
          fileName: file.name,
          mimeType: file.type,
        });
        if (!resolved) {
          errors.push(uploadErrors.invalidType);
          continue;
        }

        const { previewUrl, heicPreviewFailed } = await createPreviewUrl(
          file,
          resolved.mimeType,
        );

        newItems.push({
          localId: crypto.randomUUID(),
          file,
          fileName: file.name,
          mimeType: resolved.mimeType,
          kind: resolved.kind,
          status: "queued",
          progress: 0,
          previewUrl,
          heicPreviewFailed,
        });
      }

      if (errors.length > 0) {
        setInlineError(errors[0] ?? uploadErrors.invalidType);
      }

      if (newItems.length === 0) {
        setIsSelecting(false);
        return;
      }

      setItems((prev) => {
        const next = [...prev, ...newItems];
        itemsRef.current = next;
        return next;
      });
      queueRef.current.push(...newItems);
      setIsSelecting(false);
      void processQueueRef.current?.();
    },
    [memoryId],
  );

  const removeItem = useCallback(
    async (localId: string) => {
      const item = itemsRef.current.find((i) => i.localId === localId);
      if (!item) return;

      if (item.previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(item.previewUrl);
      }

      if (item.mediaId && memoryId) {
        await deleteMedia({
          memoryId,
          clientDraftKey,
          mediaId: item.mediaId,
        });
      }

      setItems((prev) => {
        const next = prev.filter((i) => i.localId !== localId);
        itemsRef.current = next;
        return next;
      });
    },
    [memoryId, clientDraftKey],
  );

  const retryItem = useCallback(
    (localId: string) => {
      const item = itemsRef.current.find((i) => i.localId === localId);
      if (!item?.file) return;
      setInlineError(null);
      patchItem(localId, { status: "queued", error: undefined, progress: 0 });
      queueRef.current.push({ ...item, status: "queued" });
      void processQueueRef.current?.();
    },
    [patchItem],
  );

  const hasUploading = items.some(
    (i) => i.status === "queued" || i.status === "uploading",
  );

  return {
    items,
    enqueueFiles,
    removeItem,
    retryItem,
    hasUploading,
    inlineError,
    isSelecting,
    clearInlineError: () => setInlineError(null),
  };
}
