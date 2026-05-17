export const DRAFT_STORAGE_KEY = "memory_vault_draft_key";
export const PERSON_ID_STORAGE_KEY = "memory_vault_person_id";

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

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
  "image/heic-sequence",
  "image/heif-sequence",
] as const;

export const VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/x-m4v",
  "video/3gpp",
] as const;

export const IMAGE_BUCKET = "memory-images";
export const VIDEO_BUCKET = "memory-videos";

const ACCEPT_MIME = [
  ...IMAGE_MIME_TYPES,
  ...VIDEO_MIME_TYPES,
].join(",");

const ACCEPT_EXTENSIONS =
  ".heic,.heif,.HEIC,.HEIF,.mov,.MOV,.m4v,.M4V,.mp4,.MP4,.jpg,.jpeg,.JPG,.JPEG,.png,.PNG,.webp,.WEBP,.webm,.WEBM";

export const ACCEPT_MEDIA = `${ACCEPT_MIME},${ACCEPT_EXTENSIONS}`;
