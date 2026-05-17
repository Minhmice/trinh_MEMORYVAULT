export const DRAFT_STORAGE_KEY = "memory_vault_draft_key";
export const PERSON_ID_STORAGE_KEY = "memory_vault_person_id";

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_IMAGES = 20;
export const MAX_VIDEOS = 5;
export const UPLOAD_CONCURRENCY = 3;
export const AUTOSAVE_DEBOUNCE_MS = 2500;

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

export const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
] as const;

export const IMAGE_BUCKET = "memory-images";
export const VIDEO_BUCKET = "memory-videos";

export const ACCEPT_MEDIA =
  "image/jpeg,image/png,image/webp,image/heic,image/heif,video/mp4,video/quicktime,video/webm";
