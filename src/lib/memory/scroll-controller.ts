import { PANEL_IDS, type PanelId } from "@/lib/constants";
import { ScrollTrigger } from "@/lib/gsap";

export type TunnelScrollController = {
  scrollToStep: (index: number, options?: { immediate?: boolean }) => void;
  getScrollTrigger: () => ScrollTrigger | null;
};

const PANEL_ORDER: PanelId[] = [
  PANEL_IDS.LETTER,
  PANEL_IDS.WRITE,
  PANEL_IDS.UPLOAD,
  PANEL_IDS.PREVIEW,
];

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isDesktopHorizontal(): boolean {
  return window.matchMedia(
    "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
  ).matches;
}

function scrollMobileToPanel(panelId: PanelId, immediate: boolean) {
  const el = document.getElementById(`panel-${panelId}`);
  if (!el) return;
  el.scrollIntoView({
    behavior: immediate || prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}

function scrollDesktopToStep(
  st: ScrollTrigger,
  index: number,
  panelCount: number,
  immediate: boolean,
) {
  const progress = panelCount > 1 ? index / (panelCount - 1) : 0;
  const target = st.start + (st.end - st.start) * progress;

  const lenis = (
    window as Window & {
      __lenis?: { scrollTo: (y: number, opts?: { immediate?: boolean }) => void };
    }
  ).__lenis;

  if (lenis) {
    lenis.scrollTo(target, { immediate: immediate || prefersReducedMotion() });
    return;
  }

  window.scrollTo({
    top: target,
    behavior: immediate || prefersReducedMotion() ? "auto" : "smooth",
  });
}

export function createTunnelScrollController(
  getSt: () => ScrollTrigger | null,
  panelCount: number,
): TunnelScrollController {
  return {
    scrollToStep(index: number, options?: { immediate?: boolean }) {
      const clamped = Math.max(0, Math.min(index, panelCount - 1));
      const panelId = PANEL_ORDER[clamped];
      const immediate = options?.immediate ?? prefersReducedMotion();

      if (isDesktopHorizontal()) {
        const st = getSt();
        if (st) {
          scrollDesktopToStep(st, clamped, panelCount, immediate);
          return;
        }
      }

      scrollMobileToPanel(panelId, immediate);
    },
    getScrollTrigger: getSt,
  };
}
