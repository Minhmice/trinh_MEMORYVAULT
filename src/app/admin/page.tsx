import { AdminMemoryFeed } from "@/components/admin/admin-memory-feed";

export default function AdminPage() {
  return (
    <section
      aria-label="Lưu bút đã gửi"
      className="flex min-h-0 flex-1 flex-col"
    >
      <h1 className="sr-only">Memory Vault — Lưu bút</h1>
      <AdminMemoryFeed />
    </section>
  );
}
