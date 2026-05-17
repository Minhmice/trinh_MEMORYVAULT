import type { MemoryWithMedia } from "@/lib/admin/types";
import { getDisplayName } from "@/lib/admin/slug";

type AdminMemoryCardProps = {
  memory: MemoryWithMedia;
};

export function AdminMemoryCard({ memory }: AdminMemoryCardProps) {
  const name = getDisplayName(memory);
  const images = memory.media.filter(
    (m) => m.media_type === "image" && m.media_url,
  );
  const videos = memory.media.filter(
    (m) => m.media_type === "video" && m.media_url,
  );
  const message = memory.message?.trim() || "";

  return (
    <article
      className="flex h-full w-[min(88vw,26rem)] shrink-0 snap-start flex-col rounded-xl border border-border/70 bg-card/50"
      data-memory-id={memory.id}
    >
      <header className="border-b border-border/50 px-4 py-3">
        <h2 className="font-heading text-lg font-medium leading-tight">
          {name}
        </h2>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        {message ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
            {message}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">(Không có lời nhắn)</p>
        )}

        {images.length > 0 ? (
          <figure className="space-y-2">
            <figcaption className="sr-only">Ảnh từ {name}</figcaption>
            <ul className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <li key={img.id} className="shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.media_url!}
                    alt={`Ảnh ${i + 1} — ${name}`}
                    loading="lazy"
                    decoding="async"
                    className="h-36 w-auto max-w-[14rem] rounded-lg border border-border/50 object-cover"
                  />
                </li>
              ))}
            </ul>
          </figure>
        ) : null}

        {videos.length > 0 ? (
          <figure className="space-y-2">
            <figcaption className="sr-only">Video từ {name}</figcaption>
            <ul className="space-y-2">
              {videos.map((vid) => (
                <li key={vid.id}>
                  <video
                    src={vid.media_url!}
                    controls
                    playsInline
                    preload="metadata"
                    className="max-h-48 w-full rounded-lg border border-border/50 bg-black object-contain"
                  />
                </li>
              ))}
            </ul>
          </figure>
        ) : null}
      </div>
    </article>
  );
}
