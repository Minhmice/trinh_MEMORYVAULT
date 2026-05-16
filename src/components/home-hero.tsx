"use client";

import { useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { gsap, useGSAP } from "@/lib/gsap";

export function HomeHero() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from("[data-hero-fade]", {
        opacity: 0,
        y: 24,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.12,
      });
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="relative flex min-h-[100dvh] flex-col items-center justify-center gap-10 overflow-hidden px-6 py-24"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--primary)_18%,transparent),transparent_55%)]"
        aria-hidden
      />
      <div className="relative z-10 flex max-w-2xl flex-col items-center gap-8 text-center">
        <p
          data-hero-fade
          className="text-sm font-medium tracking-[0.2em] text-muted-foreground uppercase"
        >
          Quang Trình Memory Vault
        </p>
        <h1
          data-hero-fade
          className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
        >
          Có lẽ rồi ai cũng sẽ đi về một hướng khác.
        </h1>
        <p
          data-hero-fade
          className="text-lg leading-relaxed text-muted-foreground text-pretty"
        >
          Nhưng trước khi mọi thứ chỉ còn là ký ức, hãy để lại một phần của
          cậu ở đây.
        </p>
        <div
          data-hero-fade
          className="flex flex-col gap-3 sm:flex-row"
        >
          <Button render={<Link href="/write" />} size="lg">
            Để lại lưu bút
          </Button>
          <Button variant="outline" size="lg" disabled>
            Memory gallery (sắp có)
          </Button>
        </div>
      </div>
    </section>
  );
}
