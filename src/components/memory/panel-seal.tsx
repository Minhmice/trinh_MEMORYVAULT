"use client";

import { Button } from "@/components/ui/button";
import { useMemoryFunnel } from "@/components/memory/funnel-provider";
import { sealCopy } from "@/lib/mock";
import { Particles } from "./particles";

export function PanelSeal() {
  const {
    canSubmit,
    isSubmitting,
    submitError,
    submit,
    isReady,
    hasUploading,
  } = useMemoryFunnel();

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden text-center">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--primary)_15%,transparent),transparent_50%,black_85%)]"
        aria-hidden
      />
      <Particles count={20} className="opacity-50" />

      <div className="relative z-10 flex max-w-lg flex-col items-center gap-8 px-6">
        <p className="text-sm font-medium tracking-[0.25em] text-primary uppercase">
          {sealCopy.eyebrow}
        </p>
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {sealCopy.title}
        </h2>

        <Button
          type="button"
          size="lg"
          disabled={!canSubmit}
          onClick={submit}
          className="h-14 min-w-[min(100%,20rem)] px-10 text-base font-semibold shadow-[0_0_48px_-8px_var(--primary)]"
        >
          {isSubmitting ? sealCopy.submitting : sealCopy.button}
        </Button>

        {!isReady ? (
          <p className="text-sm text-muted-foreground">Đang chuẩn bị vault…</p>
        ) : null}
        {hasUploading ? (
          <p className="text-sm text-muted-foreground">
            Đợi upload xong trước khi niêm phong.
          </p>
        ) : null}
        {submitError ? (
          <p className="text-sm text-destructive" role="alert">
            {submitError}
          </p>
        ) : null}
      </div>
    </div>
  );
}
