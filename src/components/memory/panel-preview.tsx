"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Loader2, Lock, Play, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MemoryInput } from "@/components/memory/memory-field";
import { useMemoryFunnel } from "@/components/memory/funnel-provider";
import { previewCopy, sealCopy } from "@/lib/mock";
import { gsap, useGSAP } from "@/lib/gsap";
import { Particles } from "./particles";
import { cn, normalizeMediaSrc } from "@/lib/utils";

export function PanelPreview() {
  const reducedMotion = useReducedMotion();

  const {
    fields,
    updateField,
    items,
    canAttemptSubmit,
    isSubmitting,
    isSealing,
    submitError,
    sealAndSubmit,
    isReady,
    hasUploading,
  } = useMemoryFunnel();

  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const readyMedia = items.filter(
    (i) => i.status === "ready" && (i.remoteUrl || i.previewUrl),
  );
  const hasMessage = fields.message.trim().length > 0;
  const nickname = fields.nickname.trim();
  const showRitual = isSealing || isSubmitting;

  useGSAP(
    () => {
      if (!isSealing || !glowRef.current || !cardRef.current) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduced) return;

      const tl = gsap.timeline();
      tl.fromTo(
        cardRef.current,
        { scale: 1, y: 0, opacity: 1 },
        { scale: 0.4, y: 48, opacity: 0, duration: 0.95, ease: "power2.in" },
      ).fromTo(
        glowRef.current,
        { scale: 0.8, opacity: 0.35 },
        { scale: 2, opacity: 0, duration: 0.75, ease: "power2.out" },
        "-=0.4",
      );

      return () => {
        tl.kill();
      };
    },
    { scope: rootRef, dependencies: [isSealing] },
  );

  useEffect(() => {
    if (!isSealing) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced && glowRef.current) {
      gsap.set(glowRef.current, { opacity: 0 });
    }
  }, [isSealing]);

  const statusMessages = (
    <>
      {!isReady ? (
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Đang chuẩn bị cuốn lưu bút…
        </p>
      ) : null}
      {hasUploading ? (
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Đợi ảnh gửi xong rồi hãy gửi lưu bút nhé.
        </p>
      ) : null}
      {submitError ? (
        <p className="text-center text-sm text-destructive" role="alert">
          {submitError}
        </p>
      ) : null}
    </>
  );

  return (
    <motion.div
      ref={rootRef}
      className="relative mx-auto flex h-full w-full max-w-2xl flex-col justify-center px-1"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.45,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {showRitual ? (
        <Particles
          count={12}
          className="pointer-events-none absolute inset-0 opacity-35"
        />
      ) : null}
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-1/2 left-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 blur-3xl"
        aria-hidden
      />

      <h2 className="mb-6 text-center text-2xl font-semibold tracking-tight sm:text-3xl">
        {previewCopy.title}
      </h2>

      <div className="relative flex flex-col items-center">
        <div
          ref={cardRef}
          className={cn(
            "relative w-full max-w-md overflow-hidden rounded-2xl bg-[var(--memory-paper)] text-[var(--memory-ink)]",
            "shadow-[0_24px_64px_-24px_rgba(0,0,0,0.55)] ring-1 ring-black/10",
            "rotate-[-0.4deg]",
          )}
        >
          <div
            className="pointer-events-none absolute top-0 right-0 left-0 h-10 bg-gradient-to-b from-black/[0.06] to-transparent"
            aria-hidden
          />

          <div className="relative border-b border-black/10 px-6 py-5">
            <p className="text-lg font-bold tracking-tight text-[var(--memory-ink)] sm:text-xl">
              {previewCopy.sealedLabel}
            </p>
            <p className="mt-1.5 text-sm font-medium text-black/70">
              {previewCopy.fromLabel}
            </p>
            {nickname ? (
              <p className="mt-1 text-xs text-black/55">— {nickname}</p>
            ) : null}
          </div>

          <div className="space-y-6 px-6 py-6">
            <p
              className={cn(
                "whitespace-pre-wrap text-base leading-relaxed",
                !hasMessage && "text-black/40 italic",
              )}
            >
              {hasMessage ? fields.message.trim() : previewCopy.emptyMessage}
            </p>

            {readyMedia.length > 0 ? (
              <div className="flex flex-wrap gap-4">
                {readyMedia.map((item, i) => (
                  <motion.div
                    key={item.localId}
                    className="w-28 shrink-0 rounded-sm bg-[var(--memory-paper)] p-1.5 shadow-md ring-1 ring-black/10 sm:w-32"
                    style={{ rotate: `${i % 2 === 0 ? -3 : 3}deg` }}
                    initial={
                      reducedMotion
                        ? false
                        : { opacity: 0, y: 10, scale: 0.96 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.4,
                      delay: reducedMotion ? 0 : 0.12 + i * 0.06,
                    }}
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-black/5">
                      {item.kind === "image" ? (
                        <Image
                          src={
                            normalizeMediaSrc(
                              item.remoteUrl ?? item.previewUrl,
                            ) ?? ""
                          }
                          alt=""
                          fill
                          className="object-cover"
                          sizes="128px"
                          unoptimized={(item.previewUrl ?? "").startsWith(
                            "blob:",
                          )}
                        />
                      ) : (
                        <>
                          <video
                            src={
                              normalizeMediaSrc(
                                item.remoteUrl ?? item.previewUrl,
                              ) ?? ""
                            }
                            className="h-full w-full object-cover"
                            muted
                            playsInline
                            preload="metadata"
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                            <Play className="size-6 fill-white text-white" />
                          </span>
                        </>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        {showRitual ? (
          <p
            className="mt-8 flex items-center gap-2 text-base font-medium text-primary"
            role="status"
          >
            <Sparkles className="size-5" aria-hidden />
            {sealCopy.sealingStatus}
          </p>
        ) : (
          <motion.div
            className="mt-8 flex w-full max-w-md flex-col items-stretch gap-6"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.4, delay: 0.2 }}
          >
            <div className="w-full text-left">
              <label
                htmlFor="funnel-nickname"
                className="mb-2.5 block text-sm text-muted-foreground"
              >
                {previewCopy.nicknameLabel}
              </label>
              <MemoryInput
                id="funnel-nickname"
                value={fields.nickname}
                onChange={(e) => updateField("nickname", e.target.value)}
                disabled={!isReady}
                placeholder={previewCopy.nicknamePlaceholder}
              />
            </div>
            <div className="flex flex-col items-center gap-4">
            <Button
              type="button"
              size="lg"
              disabled={!canAttemptSubmit || showRitual}
              onClick={sealAndSubmit}
              className="h-13 min-w-[min(100%,16rem)] gap-2 px-10 text-base font-semibold shadow-[0_0_48px_-8px_var(--primary)]"
            >
              {showRitual ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden />
                  {sealCopy.submitting}
                </>
              ) : (
                <>
                  <Lock className="size-5" aria-hidden />
                  {sealCopy.button}
                </>
              )}
            </Button>
            {statusMessages}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
