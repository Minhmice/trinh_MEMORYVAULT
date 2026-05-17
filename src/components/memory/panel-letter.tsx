"use client";

import Image from "next/image";
import { MemoryWriteCtaLink } from "@/components/memory/memory-write-cta-link";
import { useMemoryFunnel } from "@/components/memory/funnel-provider";
import { letterFromTrinh, letterPolaroids } from "@/lib/mock";
import { cn } from "@/lib/utils";

export function PanelLetter() {
  const { beginWriting } = useMemoryFunnel();

  return (
    <div className="relative mx-auto flex h-full w-full max-w-5xl flex-col justify-center gap-10 px-2 lg:flex-row lg:items-center lg:gap-14">
      <div className="relative z-10 mx-auto w-full max-w-[17rem] shrink-0 sm:max-w-xs lg:max-w-sm">
        <div
          className="pointer-events-none absolute -inset-8 overflow-visible opacity-[0.52] sm:-inset-10"
          aria-hidden
        >
          {letterPolaroids.map((m, i) => (
            <div
              key={m.id}
              className={cn(
                "memory-polaroid absolute w-[4.75rem] rounded-sm p-1 sm:w-24 lg:w-28",
                i === 0 && "-top-2 -left-6 sm:-left-10",
                i === 1 && "-top-1 -right-5 sm:-right-9",
                i === 2 && "-bottom-6 -left-4 sm:-left-8",
                i === 3 && "-bottom-5 -right-6 sm:-right-10",
              )}
              style={{ rotate: `${m.rotate ?? 0}deg` }}
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <Image
                  src={m.image}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 76px, 112px"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="relative z-10 aspect-[2/3] w-full overflow-hidden rounded-2xl ring-1 ring-primary/25 shadow-[0_0_40px_-16px_var(--primary)]">
          <Image
            src={letterFromTrinh.portrait}
            alt="Quang Trình và gia đình"
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 80vw, 32vw"
          />
        </div>
      </div>

      <div className="memory-letter-copy relative z-10 flex max-w-lg flex-col justify-center">
        <h2 className="text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-3xl">
          {letterFromTrinh.title}
        </h2>

        <p className="memory-letter-lead mt-5 text-lg leading-relaxed text-pretty sm:text-xl">
          {letterFromTrinh.lead}
        </p>

        <div className="mt-5 space-y-4 text-lg leading-relaxed sm:text-xl">
          {letterFromTrinh.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)} className="memory-letter-body">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-10">
          <MemoryWriteCtaLink onClick={beginWriting}>
            {letterFromTrinh.cta}
          </MemoryWriteCtaLink>
        </div>
      </div>
    </div>
  );
}
