import ExcelJS from "exceljs";
import { memoryMdFilename } from "./markdown";
import { getDisplayName } from "./slug";
import type { MemoryWithMedia } from "./types";

export async function buildMemoriesWorkbook(
  memories: MemoryWithMedia[],
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Quang Trình Memory Vault";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Memories", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  sheet.columns = [
    { header: "id", key: "id", width: 38 },
    { header: "nickname", key: "nickname", width: 18 },
    { header: "real_name", key: "real_name", width: 18 },
    { header: "class_year", key: "class_year", width: 12 },
    { header: "display_name", key: "display_name", width: 20 },
    { header: "message", key: "message", width: 48 },
    { header: "tags", key: "tags", width: 24 },
    { header: "submitted_at", key: "submitted_at", width: 22 },
    { header: "image_count", key: "image_count", width: 12 },
    { header: "video_count", key: "video_count", width: 12 },
    { header: "image_urls", key: "image_urls", width: 40 },
    { header: "video_urls", key: "video_urls", width: 40 },
    { header: "md_filename", key: "md_filename", width: 28 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1A1A1A" },
  };
  headerRow.font = { bold: true, color: { argb: "FF00FF66" } };

  for (const memory of memories) {
    const images = memory.media.filter((m) => m.media_type === "image");
    const videos = memory.media.filter((m) => m.media_type === "video");

    sheet.addRow({
      id: memory.id,
      nickname: memory.nickname ?? "",
      real_name: memory.real_name ?? "",
      class_year: memory.class_year ?? "",
      display_name: getDisplayName(memory),
      message: memory.message ?? "",
      tags: (memory.tags ?? []).join(", "),
      submitted_at: new Date(memory.updated_at),
      image_count: images.length,
      video_count: videos.length,
      image_urls: images.map((m) => m.media_url).filter(Boolean).join("\n"),
      video_urls: videos.map((m) => m.media_url).filter(Boolean).join("\n"),
      md_filename: memoryMdFilename(memory),
    });
  }

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const urlCols = [11, 12];
    for (const col of urlCols) {
      const cell = row.getCell(col);
      const val = String(cell.value ?? "");
      const firstUrl = val.split("\n")[0];
      if (firstUrl.startsWith("http")) {
        cell.value = {
          text: val.replace(/\n/g, " · "),
          hyperlink: firstUrl,
        };
        cell.font = { color: { argb: "FF00FF66" }, underline: true };
      }
    }
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}
