"use client";

import { useEffect, useState } from "react";
import { fetchMemoriesFeed } from "@/app/admin/actions";
import { useAdminAuth } from "@/components/providers/admin-auth-provider";
import type { MemoryWithMedia } from "@/lib/admin/types";
import { AdminMemoryCard } from "./admin-memory-card";
import { ExportToolbar } from "./export-toolbar";

function FeedSkeleton() {
  return (
    <>
      {[1, 2, 3].map((n) => (
        <li
          key={n}
          aria-hidden
          className="flex h-[min(70vh,32rem)] w-[min(88vw,26rem)] shrink-0 snap-start list-none flex-col rounded-xl border border-border/40 bg-muted/20"
        >
          <header className="border-b border-border/30 px-4 py-3">
            <div className="h-5 w-32 animate-pulse rounded bg-muted" />
          </header>
          <div className="space-y-3 px-4 py-4">
            <div className="h-3 w-full animate-pulse rounded bg-muted" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-muted" />
            <div className="h-28 w-full animate-pulse rounded-lg bg-muted/60" />
          </div>
        </li>
      ))}
    </>
  );
}

export function AdminMemoryFeed() {
  const { token } = useAdminAuth();
  const [memories, setMemories] = useState<MemoryWithMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    const authToken = token;

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      const result = await fetchMemoriesFeed(authToken);

      if (cancelled) return;

      setLoading(false);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setMemories(result.data);
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-4 flex shrink-0 items-center justify-end px-1">
        <ExportToolbar />
      </div>

      {error ? (
        <p className="px-1 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div
        className="relative min-h-0 flex-1 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-px-4 [-webkit-overflow-scrolling:touch]"
        tabIndex={0}
        aria-label="Danh sách lưu bút — cuộn ngang"
      >
        <ol
          className="flex h-[min(70vh,32rem)] list-none gap-5 px-4 pb-4 [scroll-snap-type:x_mandatory] sm:px-6"
          aria-busy={loading}
          aria-live="polite"
        >
          {loading ? (
            <FeedSkeleton />
          ) : memories.length === 0 ? (
            <li className="flex w-full items-center justify-center px-8 text-sm text-muted-foreground">
              Chưa có lưu bút nào.
            </li>
          ) : (
            memories.map((memory) => (
              <li key={memory.id} className="list-none">
                <AdminMemoryCard memory={memory} />
              </li>
            ))
          )}
        </ol>
      </div>
    </div>
  );
}
