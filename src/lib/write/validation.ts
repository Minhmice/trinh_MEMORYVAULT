import {
  IMAGE_BUCKET,
  IMAGE_MIME_TYPES,
  MAX_IMAGES,
  MAX_VIDEOS,
  UUID_RE,
  VIDEO_BUCKET,
  VIDEO_MIME_TYPES,
} from "@/lib/write/constants";
import type { MediaType } from "@/types/database";

export function isValidUuid(value: string): boolean {
  return UUID_RE.test(value);
}

export function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 10);
}

const EXTENSION_MEDIA: Record<string, { kind: MediaType; mimeType: string }> = {
  ".heic": { kind: "image", mimeType: "image/heic" },
  ".heif": { kind: "image", mimeType: "image/heif" },
  ".jpg": { kind: "image", mimeType: "image/jpeg" },
  ".jpeg": { kind: "image", mimeType: "image/jpeg" },
  ".png": { kind: "image", mimeType: "image/png" },
  ".webp": { kind: "image", mimeType: "image/webp" },
  ".mov": { kind: "video", mimeType: "video/quicktime" },
  ".m4v": { kind: "video", mimeType: "video/x-m4v" },
  ".mp4": { kind: "video", mimeType: "video/mp4" },
  ".webm": { kind: "video", mimeType: "video/webm" },
  ".3gp": { kind: "video", mimeType: "video/3gpp" },
  ".3gpp": { kind: "video", mimeType: "video/3gpp" },
};

export function normalizeMimeType(mimeType: string): string {
  const base = mimeType.split(";")[0]?.trim().toLowerCase() ?? "";
  if (base === "image/heic-sequence") return "image/heic";
  if (base === "image/heif-sequence") return "image/heif";
  return base;
}

export function getFileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  if (dot < 0) return "";
  return fileName.slice(dot).toLowerCase();
}

export function getMediaKind(mimeType: string): MediaType | null {
  const normalized = normalizeMimeType(mimeType);
  if (!normalized) return null;
  if ((IMAGE_MIME_TYPES as readonly string[]).includes(normalized)) {
    return "image";
  }
  if ((VIDEO_MIME_TYPES as readonly string[]).includes(normalized)) {
    return "video";
  }
  return null;
}

export type ResolvedFileMedia = {
  kind: MediaType;
  mimeType: string;
};

export function resolveFileMedia(input: {
  fileName: string;
  mimeType: string;
}): ResolvedFileMedia | null {
  const normalized = normalizeMimeType(input.mimeType);
  if (normalized) {
    const kind = getMediaKind(normalized);
    if (kind) return { kind, mimeType: normalized };
  }

  const ext = getFileExtension(input.fileName);
  const fromExt = EXTENSION_MEDIA[ext];
  if (fromExt) return fromExt;

  return null;
}

export function isHeicLike(fileName: string, mimeType: string): boolean {
  const normalized = normalizeMimeType(mimeType);
  if (normalized === "image/heic" || normalized === "image/heif") return true;
  const ext = getFileExtension(fileName);
  return ext === ".heic" || ext === ".heif";
}

export function getBucketForKind(kind: MediaType): string {
  return kind === "image" ? IMAGE_BUCKET : VIDEO_BUCKET;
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
