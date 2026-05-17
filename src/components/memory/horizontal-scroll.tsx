"use client";

import { useRef } from "react";
import {
  HorizontalScrollMarkup,
  usePinnedHorizontalScroll,
  type HorizontalScrollPanel,
  type HorizontalScrollProps,
} from "@/components/horizontal-scroll";
import { cn } from "@/lib/utils";

export type MemoryHorizontalScrollProps = Omit<
  HorizontalScrollProps,
  "ariaLabel"
> & {
  ariaLabel?: string;
};

export function MemoryHorizontalScroll({
  panels,
  className,
  pinClassName,
  trackClassName,
  snap = true,
  ariaLabel = "Memory Tunnel",
}: MemoryHorizontalScrollProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  usePinnedHorizontalScroll({
    sectionRef,
    pinRef,
    trackRef,
    panelCount: panels.length,
    snap,
  });

  return (
    <HorizontalScrollMarkup
      panels={panels}
      sectionRef={sectionRef}
      pinRef={pinRef}
      trackRef={trackRef}
      className={cn("flex-1", className)}
      pinClassName={cn("bg-fc-black", pinClassName)}
      trackClassName={trackClassName}
      ariaLabel={ariaLabel}
    />
  );
}

export type { HorizontalScrollPanel };
