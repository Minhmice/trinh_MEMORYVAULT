# Codebase Structure

**Analysis Date:** 2026-05-15

## Directory Layout

```
trinh_MEMORYVAULT/
├── .planning/
│   └── codebase/           # GSD codebase maps (this folder)
├── public/                 # Static assets (default Next.js SVGs)
├── src/
│   ├── app/                # App Router: layouts, pages, global CSS
│   ├── components/
│   │   ├── ui/             # shadcn/ui components
│   │   └── home-hero.tsx   # Landing hero (client + GSAP)
│   └── lib/
│       ├── gsap.ts         # GSAP + useGSAP registration
│       └── utils.ts        # cn() helper
├── components.json         # shadcn CLI config
├── next.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── eslint.config.mjs
├── package.json
├── package-lock.json
├── PRD.md                  # Product requirements (Vietnamese)
├── README.md               # Dev + product summary
└── AGENTS.md               # Next.js 16 agent rules (pointer)
```

**Not present yet (aliases or PRD reference):**
- `src/hooks/` — reserved in `components.json`
- `src/app/write/`, `src/app/success/`, `src/app/admin/`
- `src/app/api/`
- Test directories or config

## Directory Purposes

**`src/app/`:**
- Purpose: Routes, layouts, global styles
- Contains: `layout.tsx`, `page.tsx`, `globals.css`
- Key files:
  - `src/app/layout.tsx` — root layout, fonts, `dark` on `<html>`, metadata
  - `src/app/page.tsx` — home route `/`
  - `src/app/globals.css` — Tailwind 4, shadcn imports, Memory Vault palette

**`src/components/`:**
- Purpose: Application UI not tied to shadcn generator
- Contains: feature components at root of folder
- Key files: `src/components/home-hero.tsx`

**`src/components/ui/`:**
- Purpose: shadcn-generated primitives
- Contains: `button.tsx` only today
- Add via: `npx shadcn@latest add <component>`

**`src/lib/`:**
- Purpose: Shared modules (no React UI)
- Contains: `utils.ts`, `gsap.ts`
- Future: `supabase/` clients, validators, upload helpers

**`public/`:**
- Purpose: Static files served at `/`
- Generated: No
- Committed: Yes (scaffold SVGs only)

**`.planning/codebase/`:**
- Purpose: GSD reference docs for planners/executors
- Generated: By `/gsd-map-codebase`
- Committed: Yes (project planning)

## Key File Locations

**Entry Points:**
- `src/app/page.tsx` — `/` landing (renders `HomeHero`)
- `src/app/layout.tsx` — wraps all routes

**Configuration:**
- `package.json` — dependencies and scripts
- `tsconfig.json` — `@/*` → `./src/*`
- `components.json` — shadcn paths and `base-nova` style
- `next.config.ts` — Next.js config (empty options)
- `postcss.config.mjs` — Tailwind PostCSS
- `eslint.config.mjs` — ESLint flat config

**Core Logic:**
- `src/components/home-hero.tsx` — only feature UI implemented
- `src/lib/gsap.ts` — animation entry point

**Product spec (not executable code):**
- `PRD.md` — full product, routes, schema, MVP phases
- `README.md` — stack summary and roadmap checkboxes

**Testing:**
- Not applicable — no test files or runner config

## Naming Conventions

**Files:**
- App Router pages/layouts: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` (latter two not used yet)
- React components: kebab-case filenames (`home-hero.tsx`) exporting PascalCase (`HomeHero`)
- shadcn UI: lowercase single word (`button.tsx`) exporting named `Button`
- Lib modules: lowercase (`gsap.ts`, `utils.ts`)

**Directories:**
- Route segments: lowercase (`write`, `admin`, `memory`)
- Dynamic segments: `[id]` per Next.js convention (`admin/memory/[id]` planned)

**Imports:**
- Use `@/` alias for all `src/` imports (e.g. `@/components/home-hero`, `@/lib/gsap`)

## App Router Structure

**Current routes:**

| Path | File | Type |
|------|------|------|
| `/` | `src/app/page.tsx` | Server → client hero |

**Planned routes (PRD §18, README — no files yet):**

| Path | Suggested file |
|------|----------------|
| `/write` | `src/app/write/page.tsx` |
| `/success` | `src/app/success/page.tsx` |
| `/admin` | `src/app/admin/page.tsx` (+ layout with auth) |
| `/admin/memory/[id]` | `src/app/admin/memory/[id]/page.tsx` |

**Conventions for new routes:**
- Colocate route-only components under `src/app/<segment>/` if private to one page; shared pieces go in `src/components/`
- Use Server Components by default; add `"use client"` only for GSAP, forms, or browser APIs
- Add `metadata` export or `generateMetadata` in `page.tsx` / `layout.tsx` per route

## Where to Add New Code

**New public page (e.g. submission form):**
- Page: `src/app/write/page.tsx`
- UI: `src/components/write-form.tsx` (or split into `write/` subfolder if large)
- shadcn: `npx shadcn@latest add input textarea label card` → `src/components/ui/`
- Tests (when introduced): co-locate or `__tests__` adjacent — no precedent yet

**New landing / marketing section:**
- Component: `src/components/<name>.tsx`
- Wire in: `src/app/page.tsx` or replace `HomeHero` composition

**New shadcn component:**
- Run CLI; files land in `src/components/ui/`
- Import via `@/components/ui/<name>`

**GSAP animation in React:**
- Import: `import { gsap, useGSAP } from "@/lib/gsap"`
- Pattern: `"use client"`, `useRef` for scope, `useGSAP(() => { … }, { scope: ref })`
- Reference: `src/components/home-hero.tsx`
- Register additional GSAP plugins in `src/lib/gsap.ts` before use

**Shared hook:**
- Create `src/hooks/use-<name>.ts` (folder must be created first)
- Alias `@/hooks` already in `components.json`

**API / server logic (planned):**
- Route Handlers: `src/app/api/<resource>/route.ts`
- Or Server Actions in `src/app/actions.ts` or colocated `actions.ts` next to features
- Supabase helpers: `src/lib/supabase/client.ts`, `server.ts`

**Admin area:**
- `src/app/admin/layout.tsx` — auth gate + shell
- `src/app/admin/page.tsx` — dashboard
- `src/app/admin/memory/[id]/page.tsx` — detail view

## Special Directories

**`node_modules/`:**
- Purpose: dependencies
- Generated: Yes (`npm install`)
- Committed: No

**`.next/`:**
- Purpose: build output
- Generated: Yes (`next build` / `dev`)
- Committed: No (gitignored)

**`graphify-out/`:**
- Purpose: knowledge graph output (workspace rule references `GRAPH_REPORT.md`)
- Not present in workspace at analysis time

## shadcn Configuration Summary

From `components.json`:

| Setting | Value |
|---------|--------|
| Style | `base-nova` |
| RSC | `true` |
| Tailwind CSS | `src/app/globals.css` |
| Base color | `neutral` |
| CSS variables | `true` |
| Icons | `lucide` |
| Aliases | `@/components`, `@/components/ui`, `@/lib`, `@/hooks` |

**Add components:** run from repo root:

```bash
npx shadcn@latest add card dialog input
```

## Dependency on `src/` Layout

All application code lives under `src/` (not root-level `app/`). Next.js 16 project template with:

- No `middleware.ts` yet
- No `src/app/api/`
- No `src/app/favicon.ico` in file listing (may use default metadata icon)

When expanding, keep **feature code out of `src/app/`** except thin `page.tsx` files that compose components from `src/components/`.

---

*Structure analysis: 2026-05-15*
