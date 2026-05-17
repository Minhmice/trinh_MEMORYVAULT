"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  applyVaultTheme,
  readStoredVaultTheme,
  systemVaultTheme,
  VAULT_THEME_STORAGE_KEY,
  type VaultTheme,
} from "@/lib/theme";

type VaultThemeContextValue = {
  theme: VaultTheme;
  setTheme: (theme: VaultTheme) => void;
  toggleTheme: () => void;
  mounted: boolean;
};

const VaultThemeContext = createContext<VaultThemeContextValue | null>(null);

const themeListeners = new Set<() => void>();

function subscribeVaultTheme(callback: () => void) {
  themeListeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === VAULT_THEME_STORAGE_KEY || event.key === null) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getVaultThemeSnapshot(): VaultTheme {
  return readStoredVaultTheme() ?? systemVaultTheme();
}

function getVaultThemeServerSnapshot(): VaultTheme {
  return "daybook";
}

function notifyVaultThemeListeners() {
  themeListeners.forEach((listener) => listener());
}

export function useVaultTheme() {
  const ctx = useContext(VaultThemeContext);
  if (!ctx) {
    throw new Error("useVaultTheme must be used within VaultThemeProvider");
  }
  return ctx;
}

export function VaultThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeVaultTheme,
    getVaultThemeSnapshot,
    getVaultThemeServerSnapshot,
  );
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const setTheme = useCallback((next: VaultTheme) => {
    applyVaultTheme(next);
    try {
      localStorage.setItem(VAULT_THEME_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    notifyVaultThemeListeners();
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "night-vault" ? "daybook" : "night-vault");
  }, [setTheme, theme]);

  useEffect(() => {
    applyVaultTheme(theme);
  }, [theme]);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, mounted }),
    [theme, setTheme, toggleTheme, mounted],
  );

  return (
    <VaultThemeContext.Provider value={value}>
      {children}
    </VaultThemeContext.Provider>
  );
}
