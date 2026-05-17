import { createServiceClient } from "@/lib/supabase/server";
import type { MemoryRow } from "@/types/database";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export async function verifyDraftMemory(
  memoryId: string,
  clientDraftKey: string,
): Promise<ActionResult<MemoryRow>> {
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("memories")
    .select("*")
    .eq("id", memoryId)
    .eq("client_draft_key", clientDraftKey)
    .eq("status", "draft")
    .maybeSingle();

  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data) {
    return { ok: false, error: "Không tìm thấy bản nháp." };
  }
  return { ok: true, data: data as MemoryRow };
}
