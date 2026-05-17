"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const surface =
  "rounded-xl bg-card/40 p-1 shadow-[inset_0_1px_0_rgb(255_255_255/6%),0_0_32px_-12px_color-mix(in_srgb,var(--primary)_25%,transparent)]";

const inputSurface =
  "memory-letter-surface rounded-xl border shadow-none";

const field =
  "w-full border-0 bg-transparent text-foreground shadow-none outline-none ring-0 placeholder:text-muted-foreground/50 focus:outline-none focus-visible:outline-none focus-visible:ring-0";

type MemoryTextareaProps = React.ComponentProps<"textarea"> & {
  surfaceClassName?: string;
};

export const MemoryTextarea = React.forwardRef<
  HTMLTextAreaElement,
  MemoryTextareaProps
>(function MemoryTextarea({ className, surfaceClassName, ...props }, ref) {
  return (
    <div className={cn(surface, surfaceClassName)}>
      <textarea
        ref={ref}
        data-slot="memory-field"
        className={cn(field, "resize-none leading-relaxed", className)}
        {...props}
      />
    </div>
  );
});

type MemoryInputProps = React.ComponentProps<"input"> & {
  surfaceClassName?: string;
};

export const MemoryInput = React.forwardRef<HTMLInputElement, MemoryInputProps>(
  function MemoryInput({ className, surfaceClassName, ...props }, ref) {
    return (
      <div className={cn(inputSurface, surfaceClassName)}>
        <input
          ref={ref}
          data-slot="memory-field"
          className={cn(
            field,
            "min-h-11 px-4 py-3 text-base leading-normal",
            className,
          )}
          {...props}
        />
      </div>
    );
  },
);
