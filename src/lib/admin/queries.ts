import { createServiceClient } from "@/lib/supabase/server";
import type { MediaRow, MemoryRow } from "@/types/database";
import type {
  AdminStats,
  MemoryFilters,
  MemoryListItem,
  MemoryWithMedia,
} from "./types";

function readyMedia(media: MediaRow[]): MediaRow[] {
  return media.filter((m) => m.upload_status === "ready");
}

function toListItem(memory: MemoryRow, media: MediaRow[]): MemoryListItem {
  const ready = readyMedia(media);
  const images = ready.filter((m) => m.media_type === "image");
  const videos = ready.filter((m) => m.media_type === "video");

  return {
    id: memory.id,
    nickname: memory.nickname,
    real_name: memory.real_name,
    class_year: memory.class_year,
    message: memory.message,
    tags: memory.tags ?? [],
    updated_at: memory.updated_at,
    is_future_locked: memory.is_future_locked,
    imageCount: images.length,
    videoCount: videos.length,
    previewUrl: images[0]?.media_url ?? videos[0]?.media_url ?? null,
  };
}

export async function fetchSubmittedMemoriesWithMedia(): Promise<
  MemoryWithMedia[]
> {
  const supabase = createServiceClient();

  const { data: memories, error } = await supabase
    .from("memories")
    .select("*")
    .eq("status", "submitted")
    .order("updated_at", { ascending: false });

  if (error) throw new Error(error.message);
  if (!memories?.length) return [];

  const ids = memories.map((m) => m.id);
  const { data: mediaRows, error: mediaError } = await supabase
    .from("media")
    .select("*")
    .in("memory_id", ids)
    .eq("upload_status", "ready");

  if (mediaError) throw new Error(mediaError.message);

  const mediaByMemory = new Map<string, MediaRow[]>();
  for (const row of (mediaRows ?? []) as MediaRow[]) {
    const list = mediaByMemory.get(row.memory_id) ?? [];
    list.push(row);
    mediaByMemory.set(row.memory_id, list);
  }

  return (memories as MemoryRow[]).map((memory) => ({
    ...memory,
    media: mediaByMemory.get(memory.id) ?? [],
  }));
}

function matchesSearch(memory: MemoryRow, search: string): boolean {
  const q = search.toLowerCase().trim();
  if (!q) return true;

  const haystack = [
    memory.nickname,
    memory.real_name,
    memory.class_year,
    memory.message,
    ...(memory.tags ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}

export function filterMemories(
  items: MemoryWithMedia[],
  filters: MemoryFilters,
): MemoryWithMedia[] {
  let result = items;

  if (filters.search?.trim()) {
    result = result.filter((m) => matchesSearch(m, filters.search!));
  }

  if (filters.anonymousOnly) {
    result = result.filter((m) => !m.nickname?.trim());
  }

  if (filters.hasImage) {
    result = result.filter((m) =>
      m.media.some((x) => x.media_type === "image"),
    );
  }

  if (filters.hasVideo) {
    result = result.filter((m) =>
      m.media.some((x) => x.media_type === "video"),
    );
  }

  return result;
}

export async function listMemories(
  filters: MemoryFilters = {},
): Promise<{ items: MemoryListItem[]; total: number }> {
  const all = await fetchSubmittedMemoriesWithMedia();
  const filtered = filterMemories(all, filters);
  const offset = filters.offset ?? 0;
  const limit = filters.limit ?? 20;
  const slice = filtered.slice(offset, offset + limit);

  return {
    items: slice.map((m) => toListItem(m, m.media)),
    total: filtered.length,
  };
}

export async function getMemoryDetail(
  id: string,
): Promise<MemoryWithMedia | null> {
  const supabase = createServiceClient();

  const { data: memory, error } = await supabase
    .from("memories")
    .select("*")
    .eq("id", id)
    .eq("status", "submitted")
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!memory) return null;

  const { data: media, error: mediaError } = await supabase
    .from("media")
    .select("*")
    .eq("memory_id", id)
    .eq("upload_status", "ready")
    .order("uploaded_at", { ascending: true });

  if (mediaError) throw new Error(mediaError.message);

  return {
    ...(memory as MemoryRow),
    media: (media ?? []) as MediaRow[],
  };
}

export async function getAdminStats(): Promise<AdminStats> {
  const all = await fetchSubmittedMemoriesWithMedia();
  let totalImages = 0;
  let totalVideos = 0;

  for (const m of all) {
    for (const item of m.media) {
      if (item.media_type === "image") totalImages += 1;
      else if (item.media_type === "video") totalVideos += 1;
    }
  }

  return {
    totalMemories: all.length,
    totalImages,
    totalVideos,
    latestSubmittedAt: all[0]?.updated_at ?? null,
  };
}
