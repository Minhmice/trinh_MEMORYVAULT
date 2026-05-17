"use client";

import { PANEL_IDS } from "@/lib/constants";
import type { HorizontalScrollPanel } from "@/components/horizontal-scroll";
import { MemoryFunnelProvider } from "./funnel-provider";
import { MemoryHorizontalScroll } from "./horizontal-scroll";
import { MemoryFooter } from "./memory-footer";
import { PanelLetter } from "./panel-letter";
import { PanelWrite } from "./panel-write";
import { PanelUpload } from "./panel-upload";
import { PanelPreview } from "./panel-preview";
import { PanelSeal } from "./panel-seal";

export const MEMORY_TUNNEL_PANELS: HorizontalScrollPanel[] = [
  {
    id: PANEL_IDS.LETTER,
    className:
      "bg-[radial-gradient(ellipse_at_left,color-mix(in_srgb,var(--fc-green-deep)_40%,transparent),transparent_65%)]",
    content: <PanelLetter />,
  },
  {
    id: PANEL_IDS.WRITE,
    className:
      "bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--primary)_8%,transparent),transparent_60%)]",
    content: <PanelWrite />,
  },
  {
    id: PANEL_IDS.UPLOAD,
    className: "bg-card/20",
    content: <PanelUpload />,
  },
  {
    id: PANEL_IDS.PREVIEW,
    className:
      "bg-[radial-gradient(ellipse_at_right,color-mix(in_srgb,var(--memory-highlight)_6%,transparent),transparent_55%)]",
    content: <PanelPreview />,
  },
  {
    id: PANEL_IDS.SEAL,
    className: "bg-fc-black",
    content: <PanelSeal />,
  },
];

export function MemoryTunnelExperience() {
  return (
    <MemoryFunnelProvider>
      <MemoryHorizontalScroll panels={MEMORY_TUNNEL_PANELS} />
      <MemoryFooter />
    </MemoryFunnelProvider>
  );
}
