"use client";

import { useCallback, useRef } from "react";
import type { ScrollTrigger } from "@/lib/gsap";
import {
  HorizontalScroll,
  type HorizontalScrollPanel,
  type HorizontalScrollProps,
} from "@/components/horizontal-scroll";
import { useMemoryFunnel } from "@/components/memory/funnel-provider";
import { createTunnelScrollController } from "@/lib/memory/scroll-controller";
import { cn } from "@/lib/utils";

export type MemoryHorizontalScrollProps = Omit<
  HorizontalScrollProps,
  "ariaLabel" | "onStepChange" | "onScrollTriggerReady"
> & {
  ariaLabel?: string;
};

export function MemoryHorizontalScroll({
  panels,
  className,
  pinClassName,
  trackClassName,
  snap = true,
  ariaLabel = "Cuốn lưu bút — cuộn ngang giữa các bước",
}: MemoryHorizontalScrollProps) {
  const { setActiveStepIndex, registerScrollController } = useMemoryFunnel();
  const stRef = useRef<ScrollTrigger | null>(null);

  const onScrollTriggerReady = useCallback(
    (st: ScrollTrigger | null) => {
      stRef.current = st;
      registerScrollController(
        st
          ? createTunnelScrollController(() => stRef.current, panels.length)
          : createTunnelScrollController(() => null, panels.length),
      );
    },
    [panels.length, registerScrollController],
  );

  return (
    <HorizontalScroll
      panels={panels}
      snap={snap}
      ariaLabel={ariaLabel}
      onStepChange={setActiveStepIndex}
      onScrollTriggerReady={onScrollTriggerReady}
      className={cn("flex-1", className)}
      pinClassName={cn("bg-background", pinClassName)}
      trackClassName={trackClassName}
    />
  );
}

export type { HorizontalScrollPanel };
