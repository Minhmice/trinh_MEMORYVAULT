"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "@/lib/gsap";

const DESKTOP_SCROLL_QUERY =
  "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

type SmoothScrollProviderProps = {
  children: ReactNode;
};

function getNativeScrollTop() {
  return window.scrollY || document.documentElement.scrollTop;
}

function setNativeScrollTop(value: number) {
  window.scrollTo(0, value);
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_SCROLL_QUERY);

    let instance: Lenis | null = null;
    let rafId = 0;

    const onResize = () => ScrollTrigger.refresh();

    function enableLenis() {
      if (instance) return;

      instance = new Lenis({
        lerp: 0.08,
        smoothWheel: true,
        autoRaf: false,
      });
      window.__lenis = instance;

      ScrollTrigger.scrollerProxy(document.documentElement, {
        scrollTop(value) {
          if (arguments.length && value !== undefined) {
            if (instance) {
              instance.scrollTo(value, { immediate: true });
            } else {
              setNativeScrollTop(value);
            }
            return;
          }
          return instance?.scroll ?? getNativeScrollTop();
        },
        getBoundingClientRect() {
          return {
            top: 0,
            left: 0,
            width: window.innerWidth,
            height: window.innerHeight,
          };
        },
        pinType: "transform",
      });

      instance.on("scroll", ScrollTrigger.update);
      gsap.ticker.lagSmoothing(0);

      const raf = (time: number) => {
        if (!instance) return;
        instance.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);

      window.addEventListener("resize", onResize);
      ScrollTrigger.refresh();
    }

    function disableLenis() {
      if (!instance) return;

      const lenis = instance;
      instance = null;
      delete window.__lenis;

      cancelAnimationFrame(rafId);
      rafId = 0;
      window.removeEventListener("resize", onResize);
      lenis.off("scroll", ScrollTrigger.update);

      ScrollTrigger.scrollerProxy(document.documentElement, {});
      lenis.destroy();

      ScrollTrigger.refresh();
    }

    function syncLenis() {
      if (desktopMq.matches) {
        enableLenis();
      } else {
        disableLenis();
      }
    }

    syncLenis();
    desktopMq.addEventListener("change", syncLenis);

    return () => {
      desktopMq.removeEventListener("change", syncLenis);
      disableLenis();
    };
  }, []);

  return children;
}
