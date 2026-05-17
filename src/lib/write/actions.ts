"use server";

import { revalidatePath } from "next/cache";
import {
  IMAGE_BUCKET,
  VIDEO_BUCKET,
} from "@/lib/write/constants";
import { verifyDraftMemory, type ActionResult } from "@/lib/write/draft";
import {
  buildStoragePath,
  getBucketForKind,
  getMediaKind,
  getPublicUrl,
  isValidUuid,
  parseTags,
  validateCounts,
  validateFileSize,
} from "@/lib/write/validation";
import { createServiceClient } from "@/lib/supabase/server";
import type { MediaRow, MemoryRow } from "@/types/database";

export type DraftPayload = {
  memoryId: string;
  personId: string;
  message: string | null;
  nickname: string | null;
  realName: string | null;
  classYear: string | null;
  tags: string[];
};

export type MediaSummary = {
  id: string;
  mediaType: "image" | "video";
  mediaUrl: string | null;
  uploadStatus: "uploading" | "ready" | "failed";
  mimeType: string | null;
};

export type EnsureDraftResult = DraftPayload & { media: MediaSummary[] };

async function loadDraftForMemory(
  memory: MemoryRow,
): Promise<ActionResult<EnsureDraftResult>> {
  const supabase = createServiceClient();

  const { data: mediaRows, error: mediaError } = await supabase
    .from("media")
    .select("id, media_type, media_url, upload_status, mime_type")
    .eq("memory_id", memory.id)
    .order("uploaded_at", { ascending: true });

  if (mediaError) {
    return { ok: false, error: mediaError.message };
  }

  return {
    ok: true,
    data: {
      memoryId: memory.id,
      personId: memory.id,
      message: memory.message,
      nickname: memory.nickname,
      realName: memory.real_name,
      classYear: memory.class_year,
      tags: memory.tags ?? [],
      media: (mediaRows ?? []).map((row) => ({
        id: row.id,
        mediaType: row.media_type as "image" | "video",
        mediaUrl: row.media_url,
        uploadStatus: row.upload_status as "uploading" | "ready" | "failed",
        mimeType: row.mime_type,
      })),
    },
  };
}

export async function ensureDraftMemory(
  clientDraftKey: string,
  personId?: string,
): Promise<ActionResult<EnsureDraftResult>> {
  if (!clientDraftKey?.match(/^[0-9a-f-]{36}$/i)) {
    return { ok: false, error: "Draft key không hợp lệ." };
  }

  if (personId && !isValidUuid(personId)) {
    return { ok: false, error: "Mã người không hợp lệ." };
  }

  try {
    const supabase = createServiceClient();

    if (personId) {
      const { data: byPerson, error: personError } = await supabase
        .from("memories")
        .select("*")
        .eq("id", personId)
        .maybeSingle();

      if (personError) {
        return { ok: false, error: personError.message };
      }
      if (!byPerson) {
        return { ok: false, error: "Không tìm thấy mã người này." };
      }

      const memory = byPerson as MemoryRow;
      if (memory.status !== "draft") {
        return { ok: false, error: "Ký ức này đã được gửi." };
      }
      if (memory.client_draft_key !== clientDraftKey) {
        return {
          ok: false,
          error:
            "Mã người không khớp thiết bị này. Hãy mở lại link gốc của bạn.",
        };
      }

      return loadDraftForMemory(memory);
    }

    const { data: existing, error: findError } = await supabase
      .from("memories")
      .select("*")
      .eq("client_draft_key", clientDraftKey)
      .eq("status", "draft")
      .maybeSingle();

    if (findError) {
      return { ok: false, error: findError.message };
    }

    let memory = existing as MemoryRow | null;

    if (!memory) {
      const { data: created, error: createError } = await supabase
        .from("memories")
        .insert({
          client_draft_key: clientDraftKey,
          status: "draft",
          tags: [] as string[],
        })
        .select("*")
        .single();

      if (createError || !created) {
        return {
          ok: false,
          error: createError?.message ?? "Không tạo được bản nháp.",
        };
      }
      memory = created as MemoryRow;
    }

    return loadDraftForMemory(memory);
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Lỗi máy chủ.",
    };
  }
}

export async function updateDraftMessage(input: {
  memoryId: string;
  clientDraftKey: string;
  message: string;
  nickname?: string;
  realName?: string;
  classYear?: string;
  tagsRaw?: string;
}): Promise<ActionResult<{ savedAt: string }>> {
  const verified = await verifyDraftMemory(input.memoryId, input.clientDraftKey);
  if (!verified.ok) return verified;

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("memories")
    .update({
      message: input.message,
      nickname: input.nickname?.trim() || null,
      real_name: input.realName?.trim() || null,
      class_year: input.classYear?.trim() || null,
      tags: input.tagsRaw ? parseTags(input.tagsRaw) : verified.data.tags ?? [],
    })
    .eq("id", input.memoryId);

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, data: { savedAt: new Date().toISOString() } };
}

export async function prepareMediaUpload(input: {
  memoryId: string;
  clientDraftKey: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  imageCount: number;
  videoCount: number;
}): Promise<
  ActionResult<{
    mediaId: string;
    bucket: string;
    storagePath: string;
    signedUrl: string;
    token: string;
  }>
> {
  const verified = await verifyDraftMemory(input.memoryId, input.clientDraftKey);
  if (!verified.ok) return verified;

  const kind = getMediaKind(input.mimeType);
  if (!kind) {
    return { ok: false, error: "Định dạng file không được hỗ trợ." };
  }

  const sizeError = validateFileSize(kind, input.fileSize);
  if (sizeError) return { ok: false, error: sizeError };

  const countError = validateCounts(
    input.imageCount,
    input.videoCount,
    kind,
  );
  if (countError) return { ok: false, error: countError };

  const supabase = createServiceClient();
  const personId = input.memoryId;
  const mediaId = crypto.randomUUID();
  const bucket = getBucketForKind(kind);
  const storagePath = buildStoragePath(personId, mediaId, input.fileName);

  const { error: insertError } = await supabase.from("media").insert({
    id: mediaId,
    memory_id: personId,
    person_id: personId,
    media_type: kind,
    storage_path: storagePath,
    upload_status: "uploading",
    mime_type: input.mimeType,
    file_size_bytes: input.fileSize,
  });

  if (insertError) {
    return { ok: false, error: insertError.message };
  }

  const { data: signed, error: signError } = await supabase.storage
    .from(bucket)
    .createSignedUploadUrl(storagePath);

  if (signError || !signed) {
    await supabase.from("media").delete().eq("id", mediaId);
    return {
      ok: false,
      error: signError?.message ?? "Không tạo được đường dẫn gửi ảnh. Thử lại nhé.",
    };
  }

  return {
    ok: true,
    data: {
      mediaId,
      bucket,
      storagePath,
      signedUrl: signed.signedUrl,
      token: signed.token,
    },
  };
}

export async function completeMediaUpload(input: {
  memoryId: string;
  clientDraftKey: string;
  mediaId: string;
  bucket: string;
  storagePath: string;
}): Promise<ActionResult<{ publicUrl: string }>> {
  const verified = await verifyDraftMemory(input.memoryId, input.clientDraftKey);
  if (!verified.ok) return verified;

  const supabase = createServiceClient();
  const publicUrl = getPublicUrl(input.bucket, input.storagePath);

  const { error } = await supabase
    .from("media")
    .update({
      media_url: publicUrl,
      upload_status: "ready",
    })
    .eq("id", input.mediaId)
    .eq("memory_id", input.memoryId);

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, data: { publicUrl } };
}

export async function failMediaUpload(input: {
  memoryId: string;
  clientDraftKey: string;
  mediaId: string;
}): Promise<ActionResult<null>> {
  const verified = await verifyDraftMemory(input.memoryId, input.clientDraftKey);
  if (!verified.ok) return verified;

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("media")
    .update({ upload_status: "failed" })
    .eq("id", input.mediaId);

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, data: null };
}

export async function deleteMedia(input: {
  memoryId: string;
  clientDraftKey: string;
  mediaId: string;
}): Promise<ActionResult<null>> {
  const verified = await verifyDraftMemory(input.memoryId, input.clientDraftKey);
  if (!verified.ok) return verified;

  const supabase = createServiceClient();
  const { data: media, error: fetchError } = await supabase
    .from("media")
    .select("*")
    .eq("id", input.mediaId)
    .eq("memory_id", input.memoryId)
    .maybeSingle();

  if (fetchError || !media) {
    return { ok: false, error: fetchError?.message ?? "Không tìm thấy ảnh này." };
  }

  const row = media as MediaRow;
  const bucket =
    row.media_type === "image" ? IMAGE_BUCKET : VIDEO_BUCKET;

  await supabase.storage.from(bucket).remove([row.storage_path]);

  const { error: deleteError } = await supabase
    .from("media")
    .delete()
    .eq("id", input.mediaId);

  if (deleteError) {
    return { ok: false, error: deleteError.message };
  }

  return { ok: true, data: null };
}

export async function submitMemory(input: {
  memoryId: string;
  clientDraftKey: string;
  message: string;
  nickname?: string;
  realName?: string;
  classYear?: string;
  tagsRaw?: string;
}): Promise<ActionResult<null>> {
  const trimmed = input.message.trim();
  if (!trimmed) {
    return { ok: false, error: "Vui lòng viết lời nhắn trước khi gửi." };
  }

  const verified = await verifyDraftMemory(input.memoryId, input.clientDraftKey);
  if (!verified.ok) return verified;

  const supabase = createServiceClient();

  const { count: uploadingCount } = await supabase
    .from("media")
    .select("*", { count: "exact", head: true })
    .eq("memory_id", input.memoryId)
    .eq("upload_status", "uploading");

  if (uploadingCount && uploadingCount > 0) {
    return { ok: false, error: "Vẫn còn ảnh đang gửi. Đợi xong rồi gửi lưu bút nhé." };
  }

  const { error } = await supabase
    .from("memories")
    .update({
      message: trimmed,
      nickname: input.nickname?.trim() || null,
      real_name: input.realName?.trim() || null,
      class_year: input.classYear?.trim() || null,
      tags: input.tagsRaw ? parseTags(input.tagsRaw) : verified.data.tags ?? [],
      status: "submitted",
    })
    .eq("id", input.memoryId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, data: null };
}
