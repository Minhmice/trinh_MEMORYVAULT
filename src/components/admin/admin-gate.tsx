"use client";

import { useAdminAuth } from "@/components/providers/admin-auth-provider";
import { AdminLogin } from "./admin-login";
import { AdminShell } from "./admin-shell";

export function AdminGate({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAdminAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <AdminLogin />
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
