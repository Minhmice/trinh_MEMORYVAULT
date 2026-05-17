"use client";

/**
 * Pinned horizontal scroll driven by vertical scroll (ScrollTrigger + scrub).
 *
 * Mobile fallback (< md) and `prefers-reduced-motion`: panels stack vertically;
 * pin and horizontal tween are not created.
 */

import { type ReactNode, type RefObject, useRef } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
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
  /** Snap progress to panel centers when scrubbing (desktop only) */
  snap?: boolean;
  /** Accessible name for the scroll region */
  ariaLabel?: string;
};

type PinnedHorizontalScrollConfig = {
  sectionRef: RefObject<HTMLElement | null>;
  pinRef: RefObject<HTMLDivElement | null>;
  trackRef: RefObject<HTMLDivElement | null>;
  panelCount: number;
  snap: boolean;
};

export function usePinnedHorizontalScroll({
  sectionRef,
  pinRef,
  trackRef,
  panelCount,
  snap,
}: PinnedHorizontalScrollConfig) {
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

          gsap.to(track, {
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

          const refresh = () => ScrollTrigger.refresh();
          const ro = new ResizeObserver(refresh);
          ro.observe(track);
          window.addEventListener("load", refresh);

          return () => {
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

export function HorizontalScroll({
  panels,
  className,
  pinClassName,
  trackClassName,
  snap = false,
  ariaLabel = "Story scroll",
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
  });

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
}: HorizontalScrollMarkupProps) {
  return (
    <section
      ref={sectionRef}
      className={cn("relative w-full", className)}
      aria-label={ariaLabel}
    >
      <div
        className={cn(
          "flex flex-col snap-y snap-mandatory md:hidden",
          panels.length > 0 && "divide-y divide-border/40",
        )}
      >
        {panels.map((panel) => (
          <article
            key={panel.id}
            className={cn(
              "flex min-h-[100svh] w-full snap-start flex-col justify-center px-6 py-20 sm:px-10",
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
          "hidden h-[100svh] w-full overflow-hidden md:block",
          pinClassName,
        )}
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
              className={cn(
                "flex h-[100svh] w-screen shrink-0 flex-col justify-center px-6 py-20 sm:px-16 lg:px-24",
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
