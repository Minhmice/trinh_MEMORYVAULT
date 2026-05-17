import archiver from "archiver";
import { PassThrough } from "node:stream";
import { buildMemoryMarkdown } from "./markdown";
import { mediaArchiveName } from "./media-filename";
import { memoryFolderName } from "./slug";
import type { MemoryWithMedia } from "./types";

const FETCH_TIMEOUT_MS = 30_000;

async function fetchMediaBuffer(
  url: string,
): Promise<{ ok: true; buffer: Buffer } | { ok: false; error: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      return { ok: false, error: `HTTP ${res.status}` };
    }
    const arrayBuffer = await res.arrayBuffer();
    return { ok: true, buffer: Buffer.from(arrayBuffer) };
  } catch (e) {
    const message = e instanceof Error ? e.message : "fetch failed";
    return { ok: false, error: message };
  } finally {
    clearTimeout(timeout);
  }
}

export async function buildMemoriesZip(
  memories: MemoryWithMedia[],
): Promise<Buffer> {
  const date = new Date().toISOString().slice(0, 10);
  const root = `memory-vault-export-${date}`;
  const errors: string[] = [];

  const archive = archiver("zip", { zlib: { level: 6 } });
  const passThrough = new PassThrough();
  const chunks: Buffer[] = [];

  passThrough.on("data", (chunk: Buffer) => chunks.push(chunk));

  const done = new Promise<Buffer>((resolve, reject) => {
    passThrough.on("end", () => resolve(Buffer.concat(chunks)));
    passThrough.on("error", reject);
    archive.on("error", reject);
  });

  archive.pipe(passThrough);

  const readme = [
    "# Memory Vault Export",
    "",
    `Exported: ${new Date().toISOString()}`,
    `Memories: ${memories.length}`,
    "",
    "Structure:",
    "- `memories/{folder}/memory.md` — formatted markdown per submission",
    "- `memories/{folder}/media/` — original image and video files",
    "",
    errors.length ? "" : "",
  ].join("\n");

  archive.append(readme, { name: `${root}/README.md` });

  let index = 0;
  for (const memory of memories) {
    index += 1;
    const folder = memoryFolderName(index, memory);
    const base = `${root}/memories/${folder}`;

    archive.append(buildMemoryMarkdown(memory), {
      name: `${base}/memory.md`,
    });

    let mediaIndex = 0;
    for (const media of memory.media) {
      if (!media.media_url) continue;
      mediaIndex += 1;
      const result = await fetchMediaBuffer(media.media_url);
      const filename = mediaArchiveName(mediaIndex, media);

      if (result.ok) {
        archive.append(result.buffer, {
          name: `${base}/media/${filename}`,
        });
      } else {
        errors.push(
          `${folder}/media/${filename}: ${result.error} (${media.media_url})`,
        );
      }
    }
  }

  if (errors.length > 0) {
    archive.append(errors.join("\n"), { name: `${root}/errors.log` });
  }

  await archive.finalize();
  return done;
}
