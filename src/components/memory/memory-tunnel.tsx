"use client";

import { PANEL_IDS } from "@/lib/constants";
import type { HorizontalScrollPanel } from "@/components/horizontal-scroll";
import { MemoryFunnelProvider } from "./funnel-provider";
import { MemoryHorizontalScroll } from "./memory-horizontal-scroll";
import { MemoryProgress } from "./memory-progress";
import { VaultThemeToggle } from "./vault-theme-toggle";
import { PanelLetter } from "./panel-letter";
import { PanelWrite } from "./panel-write";
import { PanelUpload } from "./panel-upload";
import { PanelPreview } from "./panel-preview";

export const MEMORY_TUNNEL_PANELS: HorizontalScrollPanel[] = [
  {
    id: PANEL_IDS.LETTER,
    className: "memory-panel-letter",
    content: <PanelLetter />,
  },
  {
    id: PANEL_IDS.WRITE,
    className: "memory-panel-write",
    content: <PanelWrite />,
  },
  {
    id: PANEL_IDS.UPLOAD,
    className: "memory-panel-upload",
    content: <PanelUpload />,
  },
  {
    id: PANEL_IDS.PREVIEW,
    className: "memory-panel-preview",
    content: <PanelPreview />,
  },
];

export function MemoryTunnelExperience() {
  return (
    <MemoryFunnelProvider>
      <div className="pointer-events-none fixed top-0 right-0 z-40 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:p-4">
        <VaultThemeToggle className="pointer-events-auto" />
      </div>
      <MemoryProgress />
      <MemoryHorizontalScroll panels={MEMORY_TUNNEL_PANELS} />
    </MemoryFunnelProvider>
  );
}
