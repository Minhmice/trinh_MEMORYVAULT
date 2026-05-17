"use client";

import Link from "next/link";
import { LogOut, Shield } from "lucide-react";
import { useAdminAuth } from "@/components/providers/admin-auth-provider";
import { Button } from "@/components/ui/button";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { logout } = useAdminAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="shrink-0 border-b border-border/60 bg-background/90 backdrop-blur-md">
        <div className="flex h-12 items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
          <Link
            href="/admin"
            className="flex min-w-0 items-center gap-2 truncate font-heading text-sm font-medium tracking-wide"
          >
            <Shield className="size-4 shrink-0 text-fc-lime" />
            <span className="truncate">Lưu bút</span>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Trang chủ
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="h-7 gap-1 px-2 text-xs"
            >
              <LogOut className="size-3" />
              Thoát
            </Button>
          </div>
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col px-4 py-4 sm:px-6">{children}</main>
    </div>
  );
}
