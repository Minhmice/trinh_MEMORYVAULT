"use client";

import { BookOpen, Moon } from "lucide-react";
import { useVaultTheme } from "@/components/providers/vault-theme-provider";
import { cn } from "@/lib/utils";

export function VaultThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme, mounted } = useVaultTheme();

  if (!mounted) {
    return (
      <div
        className={cn(
          "size-10 rounded-full border border-border/40 bg-card/40",
          className,
        )}
        aria-hidden
      />
    );
  }

  const isNight = theme === "night-vault";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "flex size-10 items-center justify-center rounded-full border border-border/50 bg-card/60 text-foreground shadow-sm backdrop-blur-md transition-colors",
        "hover:border-primary/40 hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      aria-label={
        isNight
          ? "Chuyển sang giao diện lưu bút (sáng)"
          : "Chuyển sang giao diện đêm"
      }
      title={isNight ? "Lưu bút giấy" : "Đêm vault"}
    >
      {isNight ? (
        <BookOpen className="size-4 text-primary" aria-hidden />
      ) : (
        <Moon className="size-4 text-primary" aria-hidden />
      )}
    </button>
  );
}
