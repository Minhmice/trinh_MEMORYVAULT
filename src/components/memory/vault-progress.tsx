"use client";

import { Mail, PenLine, Paperclip, Lock } from "lucide-react";
import { MEMORY_VAULT_STEPS } from "@/lib/memory/steps";
import { VAULT_PROGRESS_HEIGHT } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useMemoryFunnel } from "./funnel-provider";

const STEP_ICONS = [Mail, PenLine, Paperclip, Lock] as const;

function draftMicrocopy(
  saveStatus: string,
  showDraftSaved: boolean,
  hasUploading: boolean,
): string | null {
  if (hasUploading) return "Đang gửi ảnh…";
  if (showDraftSaved) {
    if (saveStatus === "saving") return "Đang lưu nháp…";
    return "Đã lưu nháp";
  }
  return null;
}

export function VaultProgress() {
  const {
    activeStepIndex,
    scrollToStep,
    saveStatus,
    showDraftSaved,
    hasUploading,
  } = useMemoryFunnel();

  const micro = draftMicrocopy(saveStatus, showDraftSaved, hasUploading);
  const active = MEMORY_VAULT_STEPS[activeStepIndex];

  return (
    <nav
      className="fixed inset-x-0 top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md"
      style={{
        minHeight: VAULT_PROGRESS_HEIGHT,
        paddingTop: "env(safe-area-inset-top, 0px)",
      }}
      aria-label="Tiến trình gửi lưu bút"
    >
      <div className="mx-auto flex max-w-lg flex-col justify-center gap-1 px-4 py-2.5">
        <div className="flex items-center justify-center gap-1">
          {MEMORY_VAULT_STEPS.map((step, i) => {
            const isActive = i === activeStepIndex;
            const isPast = i < activeStepIndex;
            const Icon = STEP_ICONS[i] ?? Lock;
            return (
              <div key={step.id} className="flex items-center">
                {i > 0 ? (
                  <span
                    className={cn(
                      "mx-0.5 h-px w-3 sm:w-5",
                      isPast || isActive ? "bg-primary/45" : "bg-border/50",
                    )}
                    aria-hidden
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => scrollToStep(i)}
                  aria-current={isActive ? "step" : undefined}
                  aria-label={`Bước ${i + 1}: ${step.progressLabel}`}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full transition-all sm:size-9",
                    isActive &&
                      "bg-primary text-primary-foreground shadow-[0_0_20px_-6px_var(--primary)]",
                    isPast && !isActive && "bg-primary/15 text-primary",
                    !isActive && !isPast && "bg-muted/40 text-muted-foreground",
                  )}
                >
                  <Icon className="size-3.5" aria-hidden />
                </button>
              </div>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">
          {active?.progressLabel} — bước {activeStepIndex + 1} /{" "}
          {MEMORY_VAULT_STEPS.length}
        </p>

        {micro ? (
          <p className="truncate text-center text-[0.65rem] text-muted-foreground">
            {micro}
          </p>
        ) : null}
      </div>
    </nav>
  );
}
