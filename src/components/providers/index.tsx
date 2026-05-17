"use client";

import type { ReactNode } from "react";
import { SmoothScrollProvider } from "./smooth-scroll-provider";
import { VaultThemeProvider } from "./vault-theme-provider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <VaultThemeProvider>
      <SmoothScrollProvider>{children}</SmoothScrollProvider>
    </VaultThemeProvider>
  );
}
