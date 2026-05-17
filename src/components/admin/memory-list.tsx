"use client";

import Image from "next/image";
import Link from "next/link";
import { ImageIcon, Video } from "lucide-react";
import type { MemoryListItem } from "@/lib/admin/types";
import { getDisplayName } from "@/lib/admin/slug";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(iso));
}

function excerpt(message: string | null, max = 120): string {
  const text = message?.trim() ?? "";
  if (text.length <= max) return text || "(Không có lời nhắn)";
  return `${text.slice(0, max)}…`;
}

export function MemoryList({ items }: { items: MemoryListItem[] }) {
  if (items.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center text-muted-foreground">
          Chưa có lưu bút nào khớp bộ lọc.
        </CardContent>
      </Card>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => {
        const name = getDisplayName(item);
        return (
          <li key={item.id}>
            <Link href={`/admin/memory/${item.id}`} className="block h-full">
              <Card className="h-full transition-colors hover:border-fc-lime/30 hover:bg-card/90">
                <CardHeader className="flex flex-row gap-3 pb-2">
                  {item.previewUrl ? (
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image
                        src={item.previewUrl}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="56px"
                        unoptimized={item.previewUrl.includes(".heic")}
                      />
                    </div>
                  ) : (
                    <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <ImageIcon className="size-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate text-base">{name}</CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(item.updated_at)}
                      {item.class_year ? ` · ${item.class_year}` : ""}
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="line-clamp-3 text-sm text-muted-foreground">
                    {excerpt(item.message)}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {item.imageCount > 0 ? (
                      <Badge variant="secondary" className="gap-1">
                        <ImageIcon className="size-3" />
                        {item.imageCount}
                      </Badge>
                    ) : null}
                    {item.videoCount > 0 ? (
                      <Badge variant="secondary" className="gap-1">
                        <Video className="size-3" />
                        {item.videoCount}
                      </Badge>
                    ) : null}
                    {item.is_future_locked ? (
                      <Badge className="border-fc-lime/40 bg-fc-lime/10 text-fc-lime">
                        Future lock
                      </Badge>
                    ) : null}
                    {item.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
