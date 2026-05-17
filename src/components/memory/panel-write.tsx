"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMemoryFunnel } from "@/components/memory/funnel-provider";
import { promptChips, writeCopy } from "@/lib/mock";
import { cn } from "@/lib/utils";

function saveStatusLabel(
  status: string,
  error: string | null,
): string | null {
  switch (status) {
    case "loading":
      return "Đang chuẩn bị…";
    case "saving":
      return "Đang lưu nháp…";
    case "saved":
      return "Đã lưu nháp";
    case "error":
      return error ?? "Lỗi lưu";
    default:
      return null;
  }
}

export function PanelWrite() {
  const { fields, updateField, saveStatus, saveError, isReady } =
    useMemoryFunnel();

  const status = saveStatusLabel(saveStatus, saveError);

  function appendChip(text: string) {
    const next = fields.message
      ? `${fields.message.trimEnd()}\n\n${text}`
      : text;
    updateField("message", next);
  }

  return (
    <div className="flex h-full w-full max-w-3xl flex-col justify-center">
      <p className="mb-4 text-sm font-medium tracking-[0.2em] text-primary uppercase">
        02 — Viết ngay
      </p>

      <div className="mb-3 flex items-end justify-between gap-4">
        <Label htmlFor="funnel-message" className="text-lg font-semibold sm:text-xl">
          {writeCopy.label}
        </Label>
        {status ? (
          <span
            className={cn(
              "text-xs",
              saveStatus === "error" ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {status}
          </span>
        ) : null}
      </div>

      <p className="mb-4 text-sm text-muted-foreground">{writeCopy.hint}</p>

      <div className="mb-4 flex flex-wrap gap-2">
        {promptChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            disabled={!isReady}
            onClick={() => appendChip(chip.insert)}
            className="rounded-full border border-border/80 bg-card/60 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-primary/10 disabled:opacity-50"
          >
            {chip.label}
          </button>
        ))}
      </div>

      <div
        className={cn(
          "rounded-xl border border-primary/20 p-1",
          "shadow-[0_0_40px_-8px_color-mix(in_srgb,var(--primary)_35%,transparent)]",
        )}
      >
        <Textarea
          id="funnel-message"
          value={fields.message}
          onChange={(e) => updateField("message", e.target.value)}
          disabled={!isReady}
          placeholder={writeCopy.placeholder}
          data-lenis-prevent
          className="min-h-[220px] resize-none border-0 bg-card/60 text-base leading-relaxed focus-visible:ring-primary/30 md:min-h-[300px] md:text-lg"
        />
      </div>
    </div>
  );
}
