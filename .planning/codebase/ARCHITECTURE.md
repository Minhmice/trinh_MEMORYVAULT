# Architecture

**Analysis Date:** 2026-05-15

## Pattern Overview

**Overall:** Next.js 16 App Router monolith — server-first pages with client components only where needed (animation, forms, interactivity).

**Key Characteristics:**
- Single `src/` application root with `@/*` path alias
- Default Server Components; `"use client"` boundary for GSAP and future interactive UI
- Product logic largely **not built yet** — architecture is scaffold + landing experience; backend and admin are specified in `PRD.md`
- Visual system: forced dark mode at root, PRD “cinematic football-tech” tokens in CSS variables

## Layers

**App Router (routing & layouts):**
- Purpose: URL mapping, metadata, root HTML shell, global styles
- Location: `src/app/`
- Contains: `layout.tsx`, `page.tsx`, `globals.css`; future route segments (`write/`, `success/`, `admin/`)
- Depends on: `src/components/`, `next/font`, React
- Used by: Next.js runtime only (no imports from components into app except composition)

**Feature components:**
- Purpose: Page sections and composed UI (e.g. landing hero)
- Location: `src/components/` (non-`ui/`)
- Contains: `home-hero.tsx` (client, GSAP + CTA)
- Depends on: `src/components/ui/`, `src/lib/gsap`, `next/link`
- Used by: `src/app/page.tsx`

**Design system (shadcn/ui):**
- Purpose: Reusable primitives and variants
- Location: `src/components/ui/`
- Contains: `button.tsx` (Base UI + CVA)
- Depends on: `@base-ui/react`, `class-variance-authority`, `src/lib/utils.ts`
- Used by: feature components and future forms

**Libraries / utilities:**
- Purpose: Cross-cutting helpers and third-party setup
- Location: `src/lib/`
- Contains: `utils.ts` (`cn`), `gsap.ts` (GSAP + `useGSAP` registration)
- Depends on: npm packages only
- Used by: components; **always import GSAP from `@/lib/gsap`, not directly from `gsap`**

**Hooks (reserved):**
- Purpose: Shared React hooks
- Location: `src/hooks/` — **directory does not exist yet**; alias reserved in `components.json`
- Planned for: form state, media upload, reduced-motion wrappers

**Backend (planned, absent):**
- Purpose: Persist memories, media, admin auth
- Location: not created — expect `src/lib/supabase/`, `src/app/api/` or Server Actions per phase plans
- PRD reference: §12–§14

## Data Flow

**Landing page (implemented):**

1. Request `GET /` → Next.js renders `src/app/page.tsx` (Server Component).
2. `page.tsx` renders `<HomeHero />` (Client Component).
3. On mount, `useGSAP` in `home-hero.tsx` runs `gsap.from("[data-hero-fade]", …)` scoped to `rootRef`.
4. User clicks “Để lại lưu bút” → client navigation to `/write` via `next/link` on shadcn `Button` (`render={<Link href="/write" />}`).
5. **`/write` route does not exist** — will 404 until `src/app/write/page.tsx` (or equivalent) is added.

**Submission flow (planned, PRD §8–§9):**

1. Sender opens `/write` → form fields + multi-file upload.
2. Client validates and uploads media → storage (Supabase/R2).
3. Server writes `memories` + `media` rows.
4. Redirect to `/success` with confirmation copy.

**Owner flow (planned):**

1. `/admin` — authenticate owner (Supabase Auth or custom).
2. List/filter memories; drill into `/admin/memory/[id]`.
3. Media served from storage URLs with lazy loading / CDN (PRD §15).

**State Management:**
- No global store (Redux, Zustand, React Context for app data) — not needed at scaffold stage
- Local state: `useRef` for GSAP scope in `HomeHero`
- Future: form state on `/write` (likely React Hook Form + server actions — not chosen in repo yet)

## Key Abstractions

**GSAP module (`src/lib/gsap.ts`):**
- Purpose: Single registration point for GSAP React integration
- Pattern: Re-export `gsap` and `useGSAP` after `gsap.registerPlugin(useGSAP)`
- Consumers: Any `"use client"` component that animates — import from `@/lib/gsap` only

**`cn()` utility (`src/lib/utils.ts`):**
- Purpose: Merge Tailwind classes with conflict resolution
- Pattern: `twMerge(clsx(inputs))`
- Consumers: All shadcn components and custom components with conditional classes

**shadcn Button:**
- Purpose: Primary CTA and actions
- File: `src/components/ui/button.tsx`
- Pattern: Base UI `Button` + `cva` variants; supports `render` prop for composition with `Link`

**Design tokens:**
- Purpose: Theming without a separate `tailwind.config.js`
- File: `src/app/globals.css` — `:root`, `.dark`, `@theme inline`, `--memory-highlight`
- Pattern: `html` has `className="… dark …"` in `layout.tsx` — app is always dark mode today

## Entry Points

**HTTP — Next.js App Router:**
- Location: `src/app/layout.tsx` (root layout), `src/app/page.tsx` (`/`)
- Triggers: Browser navigation
- Responsibilities: Metadata (`title`, `description`), fonts, global CSS, page composition

**Dev server:**
- Command: `npm run dev` → `next dev --turbopack`
- Entry: Next.js CLI loads `src/app/`

**Build:**
- Command: `npm run build` → static/SSR output via Next.js 16 compiler

## Error Handling

**Strategy:** Not established for product flows (no API layer).

**Patterns observed:**
- Next.js default error boundaries — no custom `error.tsx` or `not-found.tsx` under `src/app/`
- Disabled UI for unfinished features (`Button disabled` for “Memory gallery (sắp có)” in `home-hero.tsx`)

**Planned (PRD §14):**
- Upload validation, rate limits, safe file handling on server

## Cross-Cutting Concerns

**Logging:** Not implemented beyond dev console.

**Validation:** Not implemented; PRD requires file type/size checks on upload when built.

**Authentication:** Public routes only today; admin auth planned, not coded.

**Internationalization:** `lang="vi"` on `<html>`; copy is Vietnamese in components and metadata.

**Accessibility:** Base UI primitives; hero uses semantic `<section>`, decorative gradient `aria-hidden`.

**Motion:** GSAP for entrance animations; PRD asks for restrained motion (no TikTok-style effects). ScrollTrigger and other GSAP plugins are **not registered** in `src/lib/gsap.ts` yet.

## Planned Architecture (from PRD — not in repo)

| Concern | Planned approach |
|---------|------------------|
| Persistence | Supabase Postgres |
| Files | Supabase Storage or R2 |
| Public API | Server Actions and/or Route Handlers |
| Admin | Protected `/admin` segment + auth |
| Video | Optional Mux/Cloudinary for transcoding |

## Agent / framework notes

- `AGENTS.md` warns Next.js 16 differs from older training data — consult `node_modules/next/dist/docs/` before API changes.

---

*Architecture analysis: 2026-05-15*
