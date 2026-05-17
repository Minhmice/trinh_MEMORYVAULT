"use client";

import Image from "next/image";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useMemoryFunnel } from "@/components/memory/funnel-provider";
import { previewCopy } from "@/lib/mock";
import { cn } from "@/lib/utils";

export function PanelPreview() {
  const { fields, updateField, items } = useMemoryFunnel();

  const readyMedia = items.filter(
    (i) => i.status === "ready" && (i.remoteUrl || i.previewUrl),
  );

  return (
    <div className="flex h-full w-full max-w-2xl flex-col justify-center">
      <p className="mb-4 text-sm font-medium tracking-[0.2em] text-primary uppercase">
        {previewCopy.eyebrow}
      </p>
      <h2 className="mb-8 text-3xl font-semibold tracking-tight sm:text-4xl">
        {previewCopy.title}
      </h2>

      <Card
        className={cn(
          "border-[#f5f0e6]/20 bg-[#f5f0e6]/95 text-fc-black",
          "shadow-xl ring-1 ring-black/10",
        )}
      >
        <CardHeader className="border-b border-black/10 pb-4">
          <p className="font-mono text-xs tracking-widest text-black/50 uppercase">
            Memory Vault
          </p>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <p className="whitespace-pre-wrap text-base leading-relaxed">
            {fields.message.trim() || previewCopy.emptyMessage}
          </p>

          {readyMedia.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {readyMedia.map((item) => (
                <div
                  key={item.localId}
                  className="relative aspect-[4/3] overflow-hidden rounded-lg ring-1 ring-black/10"
                >
                  <Image
                    src={item.remoteUrl ?? item.previewUrl ?? ""}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="160px"
                    unoptimized={item.previewUrl?.startsWith("blob:")}
                  />
                </div>
              ))}
            </div>
          ) : null}

          <div className="space-y-2 border-t border-black/10 pt-4">
            <Label htmlFor="funnel-nickname" className="text-black/70">
              {previewCopy.nicknameLabel}
            </Label>
            <Input
              id="funnel-nickname"
              value={fields.nickname}
              onChange={(e) => updateField("nickname", e.target.value)}
              placeholder={previewCopy.nicknamePlaceholder}
              className="border-black/15 bg-white/80 text-fc-black"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
