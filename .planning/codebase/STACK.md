# Technology Stack

**Analysis Date:** 2026-05-15

## Languages

**Primary:**
- TypeScript `^5` — all application source under `src/` (`*.ts`, `*.tsx`)

**Secondary:**
- CSS — Tailwind 4 utilities and design tokens in `src/app/globals.css`
- JSON — `components.json` (shadcn), `package.json`, `tsconfig.json`

## Runtime

**Environment:**
- Node.js — not pinned in repo (no `.nvmrc`); use a current LTS compatible with Next.js 16

**Package Manager:**
- npm (implicit from `package-lock.json`)
- Lockfile: present (`package-lock.json`)

## Frameworks

**Core:**
- Next.js `16.2.6` — App Router, React Server Components by default; client islands via `"use client"`
- React `19.2.4` / React DOM `19.2.4`

**UI & styling:**
- Tailwind CSS `^4` — via `@tailwindcss/postcss` and `@import "tailwindcss"` in `src/app/globals.css`
- shadcn/ui `^4.7.0` — CLI package; components use **base-nova** style (`components.json` → `"style": "base-nova"`)
- `@base-ui/react` `^1.4.1` — headless primitives (e.g. `Button` in `src/components/ui/button.tsx`)
- `class-variance-authority` `^0.7.1`, `clsx` `^2.1.1`, `tailwind-merge` `^3.6.0` — variant styling and `cn()` helper
- `lucide-react` `^1.16.0` — icon library (configured in shadcn; not yet used in app code)
- `tw-animate-css` `^1.4.0` — animation utilities imported in globals

**Animation:**
- GSAP `^3.15.0` + `@gsap/react` `^2.1.2` — central setup in `src/lib/gsap.ts`; used on landing hero (`src/components/home-hero.tsx`)
- Note: `PRD.md` mentions Framer Motion as a recommendation; **the implemented stack uses GSAP**, not Framer Motion

**Testing:**
- Not detected — no Vitest/Jest/Playwright config or `*.test.*` / `*.spec.*` files

**Build/Dev:**
- Turbopack — `npm run dev` runs `next dev --turbopack`
- ESLint `^9` with `eslint-config-next` `16.2.6` — flat config in `eslint.config.mjs`
- PostCSS — `postcss.config.mjs` with `@tailwindcss/postcss` only

## Key Dependencies

**Critical (runtime UI):**

| Package | Version | Role |
|---------|---------|------|
| `next` | 16.2.6 | Framework, routing, build |
| `react` / `react-dom` | 19.2.4 | UI runtime |
| `gsap` | ^3.15.0 | Timeline/tween animations |
| `@gsap/react` | ^2.1.2 | `useGSAP` hook for React |
| `shadcn` | ^4.7.0 | Component generator / Tailwind integration |
| `@base-ui/react` | ^1.4.1 | Accessible primitives for shadcn components |

**Dev / toolchain:**

| Package | Version | Role |
|---------|---------|------|
| `typescript` | ^5 | Type checking |
| `tailwindcss` | ^4 | Utility CSS |
| `@tailwindcss/postcss` | ^4 | PostCSS plugin |
| `@types/node` | ^20 | Node types |
| `@types/react` / `@types/react-dom` | ^19 | React types |

**Planned (documented, not in `package.json`):**
- Supabase client — auth, Postgres, storage (`README.md`, `PRD.md` §12)
- Optional: Cloudflare R2, Mux, Cloudinary for media (`PRD.md`)

## Configuration

**Environment:**
- No `.env` or `.env.example` in repo (`.gitignore` ignores `.env*`)
- `next.config.ts` — empty placeholder export; no env-driven config yet

**TypeScript:**
- `tsconfig.json` — `strict: true`, path alias `@/*` → `./src/*`, `jsx: "react-jsx"`, Next plugin

**shadcn:**
- `components.json` — RSC enabled, Tailwind CSS entry `src/app/globals.css`, aliases `@/components`, `@/lib`, `@/hooks`, `@/components/ui`

**Build:**
- `next build` / `next start` via `package.json` scripts
- No custom `tailwind.config.*` file — Tailwind 4 CSS-first config in `globals.css` (`@theme inline`)

## Platform Requirements

**Development:**
- Node.js + npm
- Commands: `npm install`, `npm run dev` (port 3000 default), `npm run lint`, `npm run build`

**Production:**
- Target not configured in repo — typical deployment: Vercel (Next.js default); `public/vercel.svg` is scaffold asset only
- No `vercel.json` or CI workflow detected

## Current vs Planned

**Implemented in code today:**
- Next.js App Router scaffold under `src/app/`
- Dark cinematic theme tokens in `src/app/globals.css` (`.dark` on `<html>` in `src/app/layout.tsx`)
- Landing route `/` with `HomeHero` + GSAP entrance animation
- One shadcn UI component: `src/components/ui/button.tsx`

**Planned (PRD / README, not yet coded):**
- Routes: `/write`, `/success`, `/admin`, `/admin/memory/[id]`
- Supabase backend, uploads, admin auth, memory gallery
- Additional shadcn components (card, dialog, input, etc.)
- Custom display fonts (Clash Display, Satoshi — README lists as planned; layout still uses Geist from `next/font/google`)

---

*Stack analysis: 2026-05-15*
