"use client";

import { Mail, PenLine, Paperclip, Lock } from "lucide-react";
import { MEMORY_VAULT_STEPS } from "@/lib/memory/steps";
import { useMemoryFunnel } from "@/components/memory/funnel-provider";
import { cn } from "@/lib/utils";

const STEP_ICONS = [Mail, PenLine, Paperclip, Lock] as const;

export function MemoryProgress() {
  const { activeStepIndex, scrollToStep } = useMemoryFunnel();

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-8"
      aria-label="Tiến trình gửi lưu bút"
    >
      <ol
        className={cn(
          "memory-progress-pill pointer-events-auto flex items-center gap-1 rounded-full px-3 py-2.5 backdrop-blur-xl",
          "memory-scrollbar-hide",
        )}
      >
        {MEMORY_VAULT_STEPS.map((step, index) => {
          const done = index < activeStepIndex;
          const current = index === activeStepIndex;
          const reachable = index <= activeStepIndex;
          const Icon = STEP_ICONS[index] ?? Lock;

          return (
            <li key={step.id} className="flex items-center">
              {index > 0 ? (
                <span
                  className={cn(
                    "mx-1 h-px w-4 sm:w-6",
                    done || current
                      ? "bg-primary/50"
                      : "bg-border/50",
                  )}
                  aria-hidden
                />
              ) : null}
              <button
                type="button"
                onClick={() => scrollToStep(index)}
                disabled={!reachable && !current}
                className={cn(
                  "relative flex size-9 items-center justify-center rounded-full transition-all duration-300 sm:size-10",
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  current &&
                    "scale-110 bg-primary text-primary-foreground shadow-[0_0_28px_-4px_var(--primary)]",
                  done &&
                    !current &&
                    "bg-primary/20 text-primary hover:bg-primary/30",
                  !done &&
                    !current &&
                    "bg-muted/50 text-muted-foreground hover:text-foreground/80",
                  !reachable &&
                    !current &&
                    "cursor-default opacity-40",
                )}
                aria-current={current ? "step" : undefined}
                aria-label={`Bước ${index + 1}: ${step.progressLabel}`}
              >
                <Icon className="size-3.5 sm:size-4" aria-hidden />
                {current ? (
                  <span
                    className="absolute -inset-1 rounded-full border border-primary/30 animate-pulse"
                    aria-hidden
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
