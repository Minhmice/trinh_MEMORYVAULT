import {
  IMAGE_BUCKET,
  IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGES,
  MAX_VIDEO_BYTES,
  MAX_VIDEOS,
  UUID_RE,
  VIDEO_BUCKET,
  VIDEO_MIME_TYPES,
} from "@/lib/write/constants";

export function isValidUuid(value: string): boolean {
  return UUID_RE.test(value);
}
import type { MediaType } from "@/types/database";

export function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 10);
}

export function getMediaKind(mimeType: string): MediaType | null {
  if ((IMAGE_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return "image";
  }
  if ((VIDEO_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return "video";
  }
  return null;
}

export function getBucketForKind(kind: MediaType): string {
  return kind === "image" ? IMAGE_BUCKET : VIDEO_BUCKET;
}

export function validateFileSize(kind: MediaType, size: number): string | null {
  if (kind === "image" && size > MAX_IMAGE_BYTES) {
    return "Ảnh quá nặng. Chọn file nhỏ hơn 10MB.";
  }
  if (kind === "video" && size > MAX_VIDEO_BYTES) {
    return "Video quá nặng. Chọn file nhỏ hơn 100MB.";
  }
  return null;
}

export function validateCounts(
  imageCount: number,
  videoCount: number,
  kind: MediaType,
): string | null {
  if (kind === "image" && imageCount >= MAX_IMAGES) {
    return `Tối đa ${MAX_IMAGES} ảnh.`;
  }
  if (kind === "video" && videoCount >= MAX_VIDEOS) {
    return `Tối đa ${MAX_VIDEOS} video.`;
  }
  return null;
}

export function buildStoragePath(
  personId: string,
  mediaId: string,
  fileName: string,
): string {
  const ext = fileName.includes(".")
    ? fileName.slice(fileName.lastIndexOf("."))
    : "";
  return `people/${personId}/${mediaId}${ext}`;
}

export function getPublicUrl(bucket: string, path: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  return `${base}/storage/v1/object/public/${bucket}/${path}`;
}
