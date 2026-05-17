# Quang Trình Memory Vault

Website lưu bút số cá nhân hóa dành riêng cho **Quang Trình** — không phải social network, mà là **memory vault**: nơi bạn bè để lại tâm sự, hình ảnh, video và cảm xúc cuối cấp.

> Google Form chỉ lưu thông tin. Project này phải **lưu cảm xúc**.

---

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | [Next.js](https://nextjs.org/) 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| UI | [shadcn/ui](https://ui.shadcn.com/) 4 (`base-nova`) |
| Animation | [GSAP](https://gsap.com/) 3 + `@gsap/react` |
| Backend (planned) | Supabase (auth, Postgres, storage) |

---

## Getting started

```bash
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

Copy `.env.example` → `.env.local` và điền Supabase + admin (xem bên dưới).

```bash
npm run build   # production build
npm run lint    # ESLint
```

### Admin (`/admin`)

- Mật khẩu: `ADMIN_PASSWORD` (dev) hoặc `ADMIN_PASSWORD_HASH` (bcrypt, production) — JWT ký tự động từ credential này
- Phiên **không lưu cookie** — token chỉ trong memory tab; refresh `/admin` → đăng nhập lại
- Export: từng file `.md`, bulk Excel (metadata + links), bulk ZIP (`.md` + media gốc)

Tạo bcrypt hash (tuỳ chọn):

```bash
node -e "console.log(require('bcryptjs').hashSync('your-password', 10))"
```

### Thêm shadcn component

```bash
npx shadcn@latest add card dialog input
```

### GSAP trong React

Import từ `@/lib/gsap` (đã `registerPlugin(useGSAP)`). Dùng `useGSAP` trong client components với `scope` ref — xem `src/components/home-hero.tsx`.

---

## Product vision

Mục tiêu không phải “Google Form đẹp hơn”, mà tạo không gian ký ức số với cảm giác:

- hoài niệm · thân mật · cá nhân · cinematic · tech nhẹ đúng personality Trình

### Philosophy

| Nguyên tắc | Mô tả |
|------------|--------|
| **Emotional-first** | Cảm xúc quan trọng hơn tính năng |
| **Frictionless** | Không login/đăng ký — mở link → gửi |
| **Media-driven** | Ảnh & video ngang hoặc hơn text |
| **Private by default** | Chỉ Quang Trình xem toàn bộ |
| **Personality-driven** | Đá bóng, FIFA, robot, automation, học kỹ thuật, cuối cấp |

---

## Design direction

**Cinematic Football-Tech Scrapbook** — 70% dark football-tech + 30% scrapbook nostalgia.

- Nền dark cinematic, typography sạch, motion nhẹ (GSAP)
- Card style FIFA / HUD, vẫn mềm như scrapbook học sinh

**Tránh:** cyberpunk neon, gamer RGB, enterprise, anime, minimal Apple trắng.

### Visual references

Nike · PlayStation · Spotify · SpaceX · FIFA Ultimate Team · Linear · Framer

### Color palette (EA Sports FC)

| Token | Hex | Role |
|-------|-----|------|
| FC Black | `#111111` | Background |
| FC Black elevated | `#1A1A1A` | Cards, popovers |
| FC Black surface | `#242424` | Muted, secondary |
| FC Lime | `#00FF66` | Primary, accent, ring (electric green) |
| FC Lime glow | `#5AFF9A` | Highlights |
| FC Green deep | `#004D26` | Background pattern accent |
| FC White | `#FFFFFF` | Foreground, text |
| FC Muted | `#A3A3A3` | Secondary text |

CSS variables: `src/app/globals.css` (`--fc-*` tokens).

### Typography

- Headings: Clash Display, Satoshi, General Sans (planned)
- Body: Geist (current), Inter
- Mono accents: JetBrains Mono

### UI texture

Blur glass, subtle grain, cinematic gradients, vignette, stadium-light glow — **không** hard neon, rainbow, sticker trẻ con.

---

## User types & flows

### Sender (public)

1. Mở link → cinematic intro
2. Đọc lời dẫn từ Trình
3. **“Để lại một ký ức”** → viết lời nhắn, nickname, tags (optional)
4. Upload ảnh / video → submit
5. Xác nhận: *“Memory archived successfully.”*

### Owner (Quang Trình)

1. Login admin → dashboard
2. Xem memory cards (text, ảnh, video)
3. Search / filter

---

## Features

### Landing (`/`)

Full-viewport hero, intro copy, CTA **“Để lại lưu bút”**. GSAP fade-in on load.

### Submission (`/write`) — planned

| Field | Required |
|-------|----------|
| message | ✓ |
| nickname, real name, class/year, tags | optional |

**Upload:** JPG, PNG, WebP, HEIC (multi); MP4, MOV, WebM (60–90s khuyến nghị).

**UX:** draft autosave, preview, progress (video), mobile-first.

### Memory cards — planned

Types: Standard · Photo · Video · Legendary. Visual: FIFA card + cinematic archive + scrapbook.

### Admin (`/admin`, `/admin/memory/[id]`)

Overview stats, search (name/keyword/tag), filters (image/video/anonymous), memory detail, export `.md` / Excel / ZIP.

### Video experience

Hover preview (desktop), tap expand (mobile), cinematic modal.

### Advanced (post-MVP)

- Timeline tags (lớp 10–12, đá bóng, robot…)
- FIFA Card Mode (PACE, LOYALTY, …)
- Vault intro animation (5–8s)
- Future messages (“Open in 2030”)
- Voice messages

---

## Routes

| Path | Mô tả |
|------|--------|
| `/` | Landing |
| `/write` | Form gửi lưu bút |
| `/success` | Xác nhận sau gửi |
| `/admin` | Dashboard (protected) |
| `/admin/memory/[id]` | Chi tiết memory |

---

## Data model (planned)

**memories:** `id`, `nickname`, `real_name`, `message`, `tags`, `created_at`, `is_future_locked`, `unlock_date`

**media:** `id`, `memory_id`, `media_type`, `media_url`, `thumbnail_url`, `uploaded_at`

**admin:** `id`, `email`, `password_hash`

---

## Security & performance

- Rate limiting, upload limits, anti-spam, file validation (no public login)
- Lazy load, image compression, video transcoding, CDN
- Mobile-first: sticky CTA, large upload buttons, gesture-friendly cards

---

## MVP roadmap

### Phase 1 (must ship)

- [x] Project scaffold (Next.js, TS, Tailwind, shadcn, GSAP)
- [ ] Landing page (cinematic)
- [ ] Submission form + image/video upload
- [x] Admin dashboard
- [ ] Mobile responsive + dark theme

### Phase 2

Timeline, FIFA cards, future messages, advanced gallery, richer transitions

### Phase 3

Voice messages, AI summaries, cinematic recap, yearbook export

---

## Success criteria

1. **Emotional** — users viết lời dài, chân thành
2. **Media** — nhiều ảnh/video cũ được upload
3. **Replay** — Trình vẫn quay lại sau nhiều năm
4. **Identity** — *“Website rất là Trình”*

---

## Project structure

```
src/
├── app/              # App Router pages & layouts
├── components/
│   ├── ui/           # shadcn components
│   └── home-hero.tsx # Landing hero (GSAP)
├── lib/
│   ├── gsap.ts       # GSAP + useGSAP registration
│   └── utils.ts      # cn() helpers
└── hooks/            # (future) shared hooks
```

---

## License

Private project — Quang Trình Memory Vault.
