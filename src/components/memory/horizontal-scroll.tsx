"use client";

import { useCallback, useRef } from "react";
import type { ScrollTrigger } from "@/lib/gsap";
import {
  HorizontalScrollMarkup,
  usePinnedHorizontalScroll,
  useMobilePanelObserver,
  type HorizontalScrollPanel,
  type HorizontalScrollProps,
} from "@/components/horizontal-scroll";
import { VAULT_PROGRESS_HEIGHT } from "@/lib/constants";
import { createTunnelScrollController } from "@/lib/memory/scroll-controller";
import { useMemoryFunnel } from "./funnel-provider";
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
  ariaLabel = "Memory Tunnel",
}: MemoryHorizontalScrollProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const { setActiveStepIndex, registerScrollController } = useMemoryFunnel();

  const onStepChange = useCallback(
    (index: number) => {
      setActiveStepIndex(index);
    },
    [setActiveStepIndex],
  );

  const onScrollTriggerReady = useCallback(
    (st: ScrollTrigger | null) => {
      scrollTriggerRef.current = st;
      const controller = createTunnelScrollController(
        () => scrollTriggerRef.current,
        panels.length,
      );
      registerScrollController(st ? controller : null);
    },
    [panels.length, registerScrollController],
  );

  usePinnedHorizontalScroll({
    sectionRef,
    pinRef,
    trackRef,
    panelCount: panels.length,
    snap,
    onStepChange,
    onScrollTriggerReady,
  });

  useMobilePanelObserver(
    panels.map((p) => p.id),
    onStepChange,
  );

  return (
    <HorizontalScrollMarkup
      panels={panels}
      sectionRef={sectionRef}
      pinRef={pinRef}
      trackRef={trackRef}
      className={cn("flex-1", className)}
      pinClassName={cn("bg-background", pinClassName)}
      trackClassName={trackClassName}
      ariaLabel={ariaLabel}
      panelPaddingTop={VAULT_PROGRESS_HEIGHT}
    />
  );
}

export type { HorizontalScrollPanel };
