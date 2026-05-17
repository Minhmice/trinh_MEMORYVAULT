"use client";

import { useState } from "react";
import { FileArchive, FileSpreadsheet } from "lucide-react";
import { useAdminAuth } from "@/components/providers/admin-auth-provider";
import { downloadWithAuth } from "@/lib/admin/download-client";
import { Button } from "@/components/ui/button";

export function ExportToolbar() {
  const { token } = useAdminAuth();
  const [loading, setLoading] = useState<"excel" | "zip" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleExport(kind: "excel" | "zip") {
    if (!token) return;
    setError(null);
    setLoading(kind);

    const date = new Date().toISOString().slice(0, 10);
    const url =
      kind === "excel"
        ? "/api/admin/export/excel"
        : "/api/admin/export/zip";
    const filename =
      kind === "excel"
        ? `memory-vault-${date}.xlsx`
        : `memory-vault-${date}.zip`;

    try {
      await downloadWithAuth(url, token, filename);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Export thất bại.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
      <Button
        variant="ghost"
        size="sm"
        disabled={!token || loading !== null}
        onClick={() => handleExport("excel")}
        className="w-full gap-1.5 text-muted-foreground sm:w-auto"
      >
        <FileSpreadsheet className="size-3.5" />
        {loading === "excel" ? "…" : "Excel"}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={!token || loading !== null}
        onClick={() => handleExport("zip")}
        className="w-full gap-1.5 text-muted-foreground sm:w-auto"
      >
        <FileArchive className="size-3.5" />
        {loading === "zip" ? "…" : "ZIP"}
      </Button>
      {error ? (
        <span className="w-full text-right text-xs text-destructive" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
