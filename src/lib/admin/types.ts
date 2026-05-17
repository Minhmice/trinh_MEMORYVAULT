import type { MediaRow, MemoryRow } from "@/types/database";

export type AdminActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type MemoryWithMedia = MemoryRow & {
  media: MediaRow[];
};

export type MemoryListItem = {
  id: string;
  nickname: string | null;
  real_name: string | null;
  class_year: string | null;
  message: string | null;
  tags: string[];
  updated_at: string;
  is_future_locked: boolean;
  imageCount: number;
  videoCount: number;
  previewUrl: string | null;
};

export type AdminStats = {
  totalMemories: number;
  totalImages: number;
  totalVideos: number;
  latestSubmittedAt: string | null;
};

export type MemoryFilters = {
  search?: string;
  hasImage?: boolean;
  hasVideo?: boolean;
  anonymousOnly?: boolean;
  limit?: number;
  offset?: number;
};
