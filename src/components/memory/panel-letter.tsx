"use client";

import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { letterFromTrinh, memories } from "@/lib/mock";
import { cn } from "@/lib/utils";

export function PanelLetter() {
  return (
    <div className="relative flex h-full w-full max-w-6xl flex-col justify-center gap-10 lg:flex-row lg:items-center lg:gap-14">
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-20"
        aria-hidden
      >
        {memories.slice(0, 3).map((m, i) => (
          <div
            key={m.id}
            className={cn(
              "absolute hidden w-28 rounded-sm bg-[#f5f0e6] p-1 shadow-lg sm:block",
              i === 0 && "top-[12%] left-[8%]",
              i === 1 && "top-[20%] right-[10%]",
              i === 2 && "bottom-[18%] left-[18%]",
            )}
            style={{ rotate: `${m.rotate ?? 0}deg` }}
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <Image src={m.image} alt="" fill className="object-cover" sizes="112px" />
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-sm shrink-0 lg:max-w-md">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl ring-1 ring-white/10">
          <Image
            src={letterFromTrinh.portrait}
            alt=""
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 40vw"
          />
        </div>
      </div>

      <div className="relative z-10 flex max-w-xl flex-col justify-center">
        <p className="mb-3 text-sm font-medium tracking-[0.2em] text-primary uppercase">
          {letterFromTrinh.eyebrow}
        </p>
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {letterFromTrinh.title}
        </h2>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
          {letterFromTrinh.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
        </div>
        <p className="mt-8 flex items-center gap-2 text-sm font-medium text-primary">
          {letterFromTrinh.cta}
          <ChevronRight className="size-4" aria-hidden />
        </p>
      </div>
    </div>
  );
}
