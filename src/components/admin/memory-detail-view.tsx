"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { fetchMemoryDetail } from "@/app/admin/actions";
import { useAdminAuth } from "@/components/providers/admin-auth-provider";
import { downloadWithAuth } from "@/lib/admin/download-client";
import { memoryMdFilename } from "@/lib/admin/markdown";
import { getDisplayName } from "@/lib/admin/slug";
import type { MemoryWithMedia } from "@/lib/admin/types";
import { MediaGallery } from "./media-gallery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(new Date(iso));
}

export function MemoryDetailView({ id }: { id: string }) {
  const { token } = useAdminAuth();
  const [memory, setMemory] = useState<MemoryWithMedia | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!token) return;
    const authToken = token;

    let cancelled = false;

    async function fetchDetail() {
      await Promise.resolve();
      if (cancelled) return;

      setLoading(true);
      setError(null);
      const result = await fetchMemoryDetail(authToken, id);
      if (cancelled) return;

      setLoading(false);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMemory(result.data);
    }

    void fetchDetail();

    return () => {
      cancelled = true;
    };
  }, [token, id]);

  async function handleDownloadMd() {
    if (!token || !memory) return;
    setDownloading(true);
    try {
      await downloadWithAuth(
        `/api/admin/export/${memory.id}`,
        token,
        memoryMdFilename(memory),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Tải file thất bại.");
    } finally {
      setDownloading(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Đang tải…</p>;
  }

  if (error && !memory) {
    return (
      <div className="space-y-4">
        <p className="text-destructive">{error}</p>
        <Link
          href="/admin"
          className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-sm hover:bg-muted"
        >
          ← Dashboard
        </Link>
      </div>
    );
  }

  if (!memory) return null;

  const displayName = getDisplayName(memory);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Dashboard
        </Link>
        <Button
          variant="outline"
          size="sm"
          disabled={!token || downloading}
          onClick={() => void handleDownloadMd()}
          className="gap-1.5"
        >
          <Download className="size-3.5" />
          {downloading ? "Đang tải…" : "Tải .md"}
        </Button>
      </div>

      <Card className="border-fc-lime/15">
        <CardHeader>
          <CardTitle className="font-heading text-2xl">{displayName}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {formatDate(memory.updated_at)}
            {memory.class_year ? ` · ${memory.class_year}` : ""}
          </p>
          {memory.real_name && memory.nickname ? (
            <p className="text-sm text-muted-foreground">
              Tên thật: {memory.real_name}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2 pt-2">
            {(memory.tags ?? []).map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
            {memory.is_future_locked ? (
              <Badge className="border-fc-lime/40 bg-fc-lime/10 text-fc-lime">
                Future lock
              </Badge>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          <h2 className="mb-2 font-heading text-sm font-medium text-fc-lime">
            Lời nhắn
          </h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {memory.message?.trim() || "(Không có lời nhắn)"}
          </p>
        </CardContent>
      </Card>

      <section>
        <h2 className="mb-4 font-heading text-lg font-medium">Media</h2>
        <MediaGallery media={memory.media} />
      </section>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
