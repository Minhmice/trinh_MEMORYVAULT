import type { MediaRow } from "@/types/database";

const MIME_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "image/heic-sequence": ".heic",
  "image/heif-sequence": ".heif",
  "video/mp4": ".mp4",
  "video/quicktime": ".mov",
  "video/x-m4v": ".m4v",
  "video/3gpp": ".3gp",
  "video/webm": ".webm",
};

export function extensionFromMedia(media: MediaRow): string {
  const path = media.storage_path;
  const dot = path.lastIndexOf(".");
  if (dot >= 0) {
    const ext = path.slice(dot).toLowerCase();
    if (ext.length <= 6) return ext;
  }
  if (media.mime_type && MIME_EXT[media.mime_type]) {
    return MIME_EXT[media.mime_type];
  }
  return media.media_type === "video" ? ".mp4" : ".jpg";
}

export function mediaArchiveName(
  index: number,
  media: MediaRow,
): string {
  const prefix = media.media_type === "video" ? "video" : "photo";
  const num = String(index).padStart(2, "0");
  return `${num}-${prefix}${extensionFromMedia(media)}`;
}
