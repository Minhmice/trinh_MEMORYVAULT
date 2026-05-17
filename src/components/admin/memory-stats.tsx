"use client";

import { ImageIcon, MessageSquare, Video, Clock } from "lucide-react";
import type { AdminStats } from "@/lib/admin/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatLatest(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(iso));
}

export function MemoryStats({ stats }: { stats: AdminStats }) {
  const items = [
    {
      label: "Lưu bút",
      value: stats.totalMemories,
      icon: MessageSquare,
    },
    {
      label: "Ảnh",
      value: stats.totalImages,
      icon: ImageIcon,
    },
    {
      label: "Video",
      value: stats.totalVideos,
      icon: Video,
    },
    {
      label: "Gửi mới nhất",
      value: formatLatest(stats.latestSubmittedAt),
      icon: Clock,
      isText: true,
    },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const isText = "isText" in item && item.isText;
        return (
          <Card
            key={item.label}
            className="border-border/80 bg-card/60 ring-fc-lime/10"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-normal text-muted-foreground">
                {item.label}
              </CardTitle>
              <item.icon className="size-4 text-fc-lime/80" />
            </CardHeader>
            <CardContent>
              <p
                className={
                  isText
                    ? "text-sm font-medium leading-snug"
                    : "font-heading text-2xl font-semibold tabular-nums"
                }
              >
                {item.value}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
