"use client";

import Image from "next/image";
import type { MediaRow } from "@/types/database";

export function MediaGallery({ media }: { media: MediaRow[] }) {
  const images = media.filter((m) => m.media_type === "image" && m.media_url);
  const videos = media.filter((m) => m.media_type === "video" && m.media_url);

  if (images.length === 0 && videos.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">Không có media đính kèm.</p>
    );
  }

  return (
    <div className="space-y-8">
      {images.length > 0 ? (
        <section>
          <h3 className="mb-3 font-heading text-sm font-medium text-fc-lime">
            Ảnh ({images.length})
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img, i) => (
              <a
                key={img.id}
                href={img.media_url!}
                target="_blank"
                rel="noopener noreferrer"
                className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border/60 bg-muted transition hover:border-fc-lime/40"
              >
                <Image
                  src={img.media_url!}
                  alt={`Ảnh ${i + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  unoptimized={img.media_url!.includes(".heic")}
                />
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {videos.length > 0 ? (
        <section>
          <h3 className="mb-3 font-heading text-sm font-medium text-fc-lime">
            Video ({videos.length})
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {videos.map((vid) => (
              <video
                key={vid.id}
                src={vid.media_url!}
                controls
                playsInline
                preload="metadata"
                className="w-full rounded-xl border border-border/60 bg-black"
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
