"use client";

import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type MemoryWriteCtaLinkProps = {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
} & Omit<React.ComponentProps<"button">, "type" | "onClick" | "className" | "children">;

export function MemoryWriteCtaLink({
  children,
  onClick,
  className,
  ...props
}: MemoryWriteCtaLinkProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      {...props}
      className={cn(
        "memory-write-cta group inline-flex items-center gap-1.5",
        "text-base font-semibold underline underline-offset-4",
        "transition-[text-decoration-color,opacity] duration-200",
        "hover:opacity-90",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
        "motion-reduce:transition-none",
        className,
      )}
    >
      {children}
      <ChevronRight
        className={cn(
          "size-5 shrink-0",
          "transition-transform duration-200 ease-out",
          "group-hover:translate-x-0.5",
          "motion-reduce:transition-none motion-reduce:group-hover:translate-x-0",
        )}
        aria-hidden
      />
    </button>
  );
}
