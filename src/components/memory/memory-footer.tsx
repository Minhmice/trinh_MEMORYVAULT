export function MemoryFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border/40 bg-fc-black px-6 py-12 text-center text-sm text-muted-foreground">
      <p className="font-medium text-foreground/90">Quang Trình Memory Vault</p>
      <p className="mt-2">© {year} — Ký ức được giữ lại an toàn.</p>
    </footer>
  );
}
