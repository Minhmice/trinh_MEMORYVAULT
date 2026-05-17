import type { Metadata } from "next";
import { AdminAuthProvider } from "@/components/providers/admin-auth-provider";
import { AdminGate } from "@/components/admin/admin-gate";

export const metadata: Metadata = {
  title: "Quản trị lưu bút",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthProvider>
      <AdminGate>{children}</AdminGate>
    </AdminAuthProvider>
  );
}
