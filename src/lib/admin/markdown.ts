import type { MemoryWithMedia } from "./types";
import { getDisplayName, memoryMdFilename } from "./slug";

function yamlEscape(value: string): string {
  if (/[:#\n\r"'\\]/.test(value)) {
    return JSON.stringify(value);
  }
  return value;
}

function formatDateVi(iso: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(iso));
}

export function buildMemoryMarkdown(memory: MemoryWithMedia): string {
  const displayName = getDisplayName(memory);
  const tags = memory.tags ?? [];
  const images = memory.media.filter((m) => m.media_type === "image");
  const videos = memory.media.filter((m) => m.media_type === "video");
  const submittedAt = memory.updated_at;

  const frontmatter = [
    "---",
    `id: "${memory.id}"`,
    `nickname: ${yamlEscape(memory.nickname?.trim() ?? "")}`,
    `real_name: ${yamlEscape(memory.real_name?.trim() ?? "")}`,
    `class_year: ${yamlEscape(memory.class_year?.trim() ?? "")}`,
    `tags: [${tags.map((t) => JSON.stringify(t)).join(", ")}]`,
    `submitted_at: "${submittedAt}"`,
    `source: "Quang Trình Memory Vault"`,
    "---",
  ].join("\n");

  const tagLine =
    tags.length > 0
      ? `\n\n**Tags:** ${tags.map((t) => `\`${t}\``).join(" · ")}`
      : "";

  const classLine = memory.class_year?.trim()
    ? `\n\n**Lớp / năm:** ${memory.class_year.trim()}`
    : "";

  const messageBlock = (memory.message?.trim() ?? "(Không có lời nhắn)")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n");

  const imageSection =
    images.length > 0
      ? [
          "---",
          "",
          `## Ảnh (${images.length})`,
          "",
          ...images.map((img, i) => {
            const url = img.media_url ?? "";
            return `![Ảnh ${i + 1}](${url})`;
          }),
        ].join("\n")
      : "";

  const videoSection =
    videos.length > 0
      ? [
          "---",
          "",
          `## Video (${videos.length})`,
          "",
          ...videos.map((vid, i) => {
            const url = vid.media_url ?? "#";
            return `- [Video ${i + 1}](${url})`;
          }),
        ].join("\n")
      : "";

  return [
    frontmatter,
    "",
    `# Ký ức từ ${displayName}`,
    "",
    `> *Memory archived · ${formatDateVi(submittedAt)}*`,
    tagLine,
    classLine,
    "",
    "---",
    "",
    "## Lời nhắn",
    "",
    messageBlock,
    imageSection,
    videoSection,
    "",
    "---",
    "",
    "_Exported from Quang Trình Memory Vault._",
    "",
  ]
    .filter((block) => block !== "")
    .join("\n");
}

export { memoryMdFilename };
