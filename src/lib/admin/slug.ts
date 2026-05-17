export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function getDisplayName(memory: {
  nickname: string | null;
  real_name: string | null;
}): string {
  const nick = memory.nickname?.trim();
  if (nick) return nick;
  const real = memory.real_name?.trim();
  if (real) return real;
  return "Ẩn danh";
}

export function memoryFolderName(
  index: number,
  memory: { nickname: string | null; real_name: string | null; id: string },
): string {
  const slug = slugify(getDisplayName(memory)) || "memory";
  const shortId = memory.id.slice(0, 8);
  return `${String(index).padStart(3, "0")}-${slug}-${shortId}`;
}

export function memoryMdFilename(memory: {
  nickname: string | null;
  real_name: string | null;
  id: string;
}): string {
  const slug = slugify(getDisplayName(memory)) || "memory";
  return `memory-${slug}-${memory.id.slice(0, 8)}.md`;
}
