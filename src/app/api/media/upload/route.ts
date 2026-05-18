import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { verifyDraftMemory } from "@/lib/write/draft";
import { isValidUuid } from "@/lib/write/validation";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const memoryId = formData.get("memoryId");
    const clientDraftKey = formData.get("clientDraftKey");
    const mediaId = formData.get("mediaId");
    const bucket = formData.get("bucket");
    const storagePath = formData.get("storagePath");
    const mimeType = formData.get("mimeType");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Thiếu file gửi lên." }, { status: 400 });
    }

    if (
      typeof memoryId !== "string" ||
      typeof clientDraftKey !== "string" ||
      typeof mediaId !== "string" ||
      typeof bucket !== "string" ||
      typeof storagePath !== "string"
    ) {
      return NextResponse.json({ error: "Thiếu thông tin gửi file." }, { status: 400 });
    }

    if (
      !isValidUuid(memoryId) ||
      !isValidUuid(clientDraftKey) ||
      !isValidUuid(mediaId)
    ) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }

    if (bucket !== "memory-images" && bucket !== "memory-videos") {
      return NextResponse.json({ error: "Bucket không hợp lệ." }, { status: 400 });
    }

    const verified = await verifyDraftMemory(memoryId, clientDraftKey);
    if (!verified.ok) {
      return NextResponse.json({ error: verified.error }, { status: 403 });
    }

    const supabase = createServiceClient();
    const { data: mediaRow, error: mediaError } = await supabase
      .from("media")
      .select("id, storage_path, upload_status")
      .eq("id", mediaId)
      .eq("memory_id", memoryId)
      .maybeSingle();

    if (mediaError || !mediaRow) {
      return NextResponse.json(
        { error: mediaError?.message ?? "Không tìm thấy media để gửi." },
        { status: 404 },
      );
    }

    if (mediaRow.storage_path !== storagePath) {
      return NextResponse.json({ error: "Đường dẫn file không khớp." }, { status: 400 });
    }

    const contentType =
      typeof mimeType === "string" && mimeType
        ? mimeType
        : file.type || "application/octet-stream";

    const bytes = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, bytes, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      console.error("[media/upload]", uploadError);
      return NextResponse.json(
        { error: uploadError.message || "Không lưu được file lên storage." },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[media/upload]", e);
    const message =
      e instanceof Error ? e.message : "Gửi file thất bại. Thử lại nhé.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
