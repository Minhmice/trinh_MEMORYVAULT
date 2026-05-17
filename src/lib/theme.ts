export const VAULT_THEME_STORAGE_KEY = "memory-vault-theme";

export type VaultTheme = "night-vault" | "daybook";

export function isVaultTheme(value: string | null): value is VaultTheme {
  return value === "night-vault" || value === "daybook";
}

export function systemVaultTheme(): VaultTheme {
  return "daybook";
}

export function applyVaultTheme(theme: VaultTheme) {
  const root = document.documentElement;
  root.classList.remove("dark", "theme-daybook", "theme-night-vault");
  if (theme === "night-vault") {
    root.classList.add("dark", "theme-night-vault");
  } else {
    root.classList.add("theme-daybook");
  }
}

export function readStoredVaultTheme(): VaultTheme | null {
  try {
    const stored = localStorage.getItem(VAULT_THEME_STORAGE_KEY);
    return isVaultTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}
