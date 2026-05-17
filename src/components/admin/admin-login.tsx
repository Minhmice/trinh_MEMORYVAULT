"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { useAdminAuth } from "@/components/providers/admin-auth-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminLogin() {
  const { login } = useAdminAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await login(password);
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setPassword("");
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <Card className="w-full max-w-md border-fc-lime/20 bg-card/80 backdrop-blur-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full border border-fc-lime/30 bg-fc-lime/10">
            <Lock className="size-5 text-fc-lime" />
          </div>
          <CardTitle className="font-heading text-xl">
            Memory Vault Admin
          </CardTitle>
          <CardDescription>
            Nhập mật khẩu để xem lưu bút. Phiên chỉ tồn tại trong tab hiện tại —
            refresh sẽ yêu cầu đăng nhập lại.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-password">Mật khẩu</Label>
              <Input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>
            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}
            <Button
              type="submit"
              className="w-full bg-fc-lime text-fc-black hover:bg-fc-lime/90"
              disabled={loading || !password}
            >
              {loading ? "Đang xác thực…" : "Vào admin"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
