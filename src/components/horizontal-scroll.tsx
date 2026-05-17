"use client";

/**
 * Pinned horizontal scroll driven by vertical scroll (ScrollTrigger + scrub).
 *
 * Mobile fallback (< md) and `prefers-reduced-motion`: panels stack vertically;
 * pin and horizontal tween are not created.
 */

import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
} from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { VAULT_PROGRESS_HEIGHT } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type HorizontalScrollPanel = {
  id: string;
  content: ReactNode;
  className?: string;
};

export type HorizontalScrollProps = {
  panels: HorizontalScrollPanel[];
  className?: string;
  pinClassName?: string;
  trackClassName?: string;
  snap?: boolean;
  ariaLabel?: string;
  onStepChange?: (index: number) => void;
  onScrollTriggerReady?: (st: ScrollTrigger | null) => void;
  panelPaddingTop?: number;
};

type PinnedHorizontalScrollConfig = {
  sectionRef: RefObject<HTMLElement | null>;
  pinRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  panelCount: number;
  snap: boolean;
  onStepChange?: (index: number) => void;
  onScrollTriggerReady?: (st: ScrollTrigger | null) => void;
};

export function usePinnedHorizontalScroll({
  sectionRef,
  pinRef,
  trackRef,
  panelCount,
  snap,
  onStepChange,
  onScrollTriggerReady,
}: PinnedHorizontalScrollConfig) {
  const onStepChangeRef = useRef(onStepChange);
  const onStReadyRef = useRef(onScrollTriggerReady);

  useEffect(() => {
    onStepChangeRef.current = onStepChange;
    onStReadyRef.current = onScrollTriggerReady;
  });

  useGSAP(
    () => {
      const section = sectionRef.current;
      const pin = pinRef.current;
      const track = trackRef.current;
      if (!section || !pin || !track || panelCount < 2) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop:
            "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        },
        () => {
          const getScrollDistance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth);

          const tween = gsap.to(track, {
            x: () => -getScrollDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              pin,
              pinSpacing: true,
              start: "top top",
              end: () => `+=${getScrollDistance()}`,
              scrub: true,
              invalidateOnRefresh: true,
              anticipatePin: 1,
              onUpdate(self) {
                const idx = Math.round(self.progress * (panelCount - 1));
                onStepChangeRef.current?.(idx);
              },
              ...(snap && panelCount > 1
                ? {
                    snap: {
                      snapTo: 1 / (panelCount - 1),
                      duration: { min: 0.15, max: 0.35 },
                      delay: 0.05,
                      ease: "power1.inOut",
                    },
                  }
                : {}),
            },
          });

          const st = tween.scrollTrigger ?? null;
          onStReadyRef.current?.(st);

          const refresh = () => ScrollTrigger.refresh();
          const ro = new ResizeObserver(refresh);
          ro.observe(track);
          window.addEventListener("load", refresh);

          return () => {
            onStReadyRef.current?.(null);
            ro.disconnect();
            window.removeEventListener("load", refresh);
          };
        },
      );

      return () => mm.revert();
    },
    {
      scope: sectionRef,
      dependencies: [panelCount, snap],
      revertOnUpdate: true,
    },
  );
}

/** Mobile: track which panel is in view */
export function useMobilePanelObserver(
  panelIds: string[],
  onStepChange?: (index: number) => void,
) {
  const onStepChangeRef = useRef(onStepChange);

  useEffect(() => {
    onStepChangeRef.current = onStepChange;
  });

  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    if (mq.matches) return;

    const elements = panelIds
      .map((id) => document.getElementById(`panel-${id}`))
      .filter(Boolean) as HTMLElement[];

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          const panelId = visible[0].target.id.replace("panel-", "");
          const idx = panelIds.indexOf(panelId);
          if (idx >= 0) onStepChangeRef.current?.(idx);
        }
      },
      {
        threshold: [0.35, 0.55, 0.75],
        rootMargin: `-${VAULT_PROGRESS_HEIGHT}px 0px -40% 0px`,
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [panelIds]);
}

export function HorizontalScroll({
  panels,
  className,
  pinClassName,
  trackClassName,
  snap = false,
  ariaLabel = "Story scroll",
  onStepChange,
  onScrollTriggerReady,
  panelPaddingTop = VAULT_PROGRESS_HEIGHT,
}: HorizontalScrollProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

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
      className={className}
      pinClassName={pinClassName}
      trackClassName={trackClassName}
      ariaLabel={ariaLabel}
      panelPaddingTop={panelPaddingTop}
    />
  );
}

type HorizontalScrollMarkupProps = {
  panels: HorizontalScrollPanel[];
  sectionRef: RefObject<HTMLElement | null>;
  pinRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  className?: string;
  pinClassName?: string;
  trackClassName?: string;
  ariaLabel: string;
  panelPaddingTop: number;
};

export function HorizontalScrollMarkup({
  panels,
  sectionRef,
  pinRef,
  trackRef,
  className,
  pinClassName,
  trackClassName,
  ariaLabel,
  panelPaddingTop,
}: HorizontalScrollMarkupProps) {
  const padStyle = { paddingTop: panelPaddingTop };

  return (
    <section
      ref={sectionRef}
      data-memory-tunnel-section
      className={cn("relative w-full", className)}
      aria-label={ariaLabel}
    >
      <div
        className={cn(
          "flex flex-col snap-y snap-mandatory md:hidden motion-reduce:flex",
          panels.length > 0 && "divide-y divide-border/40",
        )}
      >
        {panels.map((panel) => (
          <article
            key={panel.id}
            id={`panel-${panel.id}`}
            data-panel-id={panel.id}
            style={padStyle}
            className={cn(
              "flex min-h-[100dvh] w-full snap-start flex-col justify-center px-6 pb-12 sm:px-10 sm:pb-16",
              panel.className,
            )}
          >
            {panel.content}
          </article>
        ))}
      </div>

      <div
        ref={pinRef}
        className={cn(
          "hidden h-[100dvh] w-full overflow-hidden md:block motion-reduce:hidden",
          pinClassName,
        )}
        style={padStyle}
      >
        <div
          ref={trackRef}
          className={cn(
            "flex h-full w-max will-change-transform",
            trackClassName,
          )}
        >
          {panels.map((panel) => (
            <article
              key={panel.id}
              id={`panel-${panel.id}`}
              data-panel-id={panel.id}
              className={cn(
                "flex h-[100dvh] w-screen shrink-0 flex-col justify-center px-6 pb-12 sm:px-16 sm:pb-16 lg:px-24",
                panel.className,
              )}
            >
              {panel.content}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
