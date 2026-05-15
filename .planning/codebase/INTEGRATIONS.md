# External Integrations

**Analysis Date:** 2026-05-15

## APIs & External Services

**Status:** No third-party API clients are installed or called in application code. The project is frontend scaffold + product spec (`PRD.md`, `README.md`).

**Planned — backend & data (PRD §12, README):**

| Service | Purpose | Status |
|---------|---------|--------|
| Supabase | Postgres (`memories`, `media`, `admin`), auth for owner, file storage | Recommended; **not integrated** — no `@supabase/supabase-js` in `package.json` |
| Firebase | Alternative backend | Mentioned in PRD only |
| Cloudflare R2 | Media object storage | PRD alternative to Supabase Storage |
| Mux / Cloudinary | Video transcoding & delivery | PRD optional; not chosen in code |

## Data Storage

**Databases:**
- None connected
- Planned schema documented in `PRD.md` §13 and `README.md`:
  - `memories` — submissions (nickname, message, tags, future-lock fields)
  - `media` — files linked to memories
  - `admin` — owner credentials

**File Storage:**
- Not implemented
- Planned: Supabase Storage or Cloudflare R2 for JPG/PNG/WebP/HEIC and MP4/MOV/WebM uploads

**Caching:**
- None — no Redis, edge cache config, or Next.js `unstable_cache` usage

## Authentication & Identity

**Public senders (planned):**
- No login — frictionless submit flow (`PRD.md` §2, §14)
- Security via rate limiting, upload caps, validation (not implemented)

**Owner / admin (planned):**
- Supabase Auth or custom admin table (`admin.email`, `admin.password_hash` in PRD)
- Protected routes: `/admin`, `/admin/memory/[id]`
- **No auth middleware, session, or API routes exist in repo**

## Monitoring & Observability

**Error Tracking:**
- None

**Logs:**
- Console only (default Next.js); no structured logging library

## CI/CD & Deployment

**Hosting:**
- Not configured — no `vercel.json`, GitHub Actions, or deploy scripts in repo

**CI Pipeline:**
- None detected

## Environment Configuration

**Required env vars (planned — names not finalized in code):**
- Supabase: typically `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and server-side `SUPABASE_SERVICE_ROLE_KEY` for admin/upload routes
- Admin secrets, upload limits, and optional CDN/video provider keys — **to be defined when backend is added**

**Secrets location:**
- `.env*` files gitignored (`.gitignore` line 34)
- No `.env.example` committed for documentation

**Current state:**
- No environment files present in workspace

## Webhooks & Callbacks

**Incoming:**
- None — no `src/app/api/**` route handlers

**Outgoing:**
- None

## Fonts & Assets (active integrations)

**Google Fonts (via Next.js):**
- `Geist` and `Geist_Mono` loaded in `src/app/layout.tsx` with `next/font/google`
- CSS variables: `--font-geist-sans`, `--font-geist-mono` applied on `<html>`

**Static assets:**
- Default Next.js SVGs in `public/` (`vercel.svg`, `next.svg`, etc.) — not used by current landing UI

## Animation (in-process, not external)

**GSAP:**
- npm packages `gsap`, `@gsap/react` — no CDN or license server calls in app code
- Registration: `gsap.registerPlugin(useGSAP)` in `src/lib/gsap.ts`

## Integration Implementation Guide (for future phases)

When adding Supabase:

1. Install `@supabase/supabase-js` and create `src/lib/supabase/` clients (browser vs server split per Next.js 16 patterns).
2. Add Server Actions or Route Handlers under `src/app/api/` for uploads and memory creation.
3. Wire env vars locally and on host; never commit secrets.
4. Align tables with `PRD.md` §13 before building `/write` and `/admin`.

When adding media CDN (Mux/Cloudinary):

- Use after direct upload path is defined; PRD §12 lists as optional for transcoding.

---

*Integration audit: 2026-05-15*
