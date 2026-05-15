import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function WritePage() {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 px-6 text-center">
      <h1 className="text-2xl font-semibold">Để lại lưu bút</h1>
      <p className="max-w-md text-muted-foreground">
        Form gửi ký ức sẽ được xây ở Phase 1 — upload ảnh, video và lời
        nhắn.
      </p>
      <Button render={<Link href="/" />}>Về trang chủ</Button>
    </main>
  );
}
