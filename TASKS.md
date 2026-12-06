# TASKS

Legend: `[x]` done and verified · `[~]` implemented, not yet verified end-to-end (see note) · `[ ]` open

> **Verification note (2026-12-06):** the authoring environment had no npm registry access.
> `src/lib/**` was type-checked with real `pdf-lib`/`pdfjs-dist` types and unit-tested (50 tests).
> All `.ts/.tsx` files were type-checked against permissive React/Next shims and bundle-checked
> with esbuild (no syntax or import errors). **Not yet run:** `npm install`, ESLint, `next build`,
> browser testing. UI items are therefore `[~]` until `npm run check` passes and each flow is clicked through.

## Phase 0–1 · Inspection & planning
- [x] Inspect repository (empty) and environment
- [x] PROJECT_PLAN.md, ARCHITECTURE.md, TASKS.md

## Phase 2 · Foundation
- [~] Next.js/TS/Tailwind v4 config, security headers + CSP
- [~] Design tokens, glass utilities, light/dark theme without flash, reduced motion
- [~] UI primitives: Button, GlassCard, Badge, Notice, Progress, Field/Input/Textarea/Select, Segmented, Dropzone, Icon set
- [~] Header, mobile menu, mobile bottom tab bar, footer, skip link
- [~] Landing page, PDF hub, pricing, privacy, 404, error boundary

## Phase 3 · MVP tools
- [x] PDF domain ops (merge, split, extract, reorder, rotate, watermark, optimize, metadata, images→PDF) — unit-tested
- [~] PDF tool UIs for all 11 tools at `/pdf/[tool]`
- [~] PDF.js rendering (PDF→images, thumbnails, text extraction, scanned-PDF detection)
- [~] OCR tool (Tesseract.js eng/rus/hye, confidence, auto-orientation, scanned PDF OCR, camera capture)
- [x] Conversion registry (honest matrix) + text converters (RTF→TXT, CSV↔JSON) — unit-tested
- [~] Converter UI (images↔, images→PDF, PDF→PNG/JPG/TXT, TXT→DOCX, RTF→TXT, CSV↔JSON)
- [x] CV model, ATS review, plain-text export, safe JSON import — unit-tested
- [~] CV Studio UI (EN/HY, 3 templates, autosave, backup/restore, print-to-PDF, AI improve summary)
- [x] AI: OpenRouter adapter, model fallback, prompt building — unit-tested
- [~] `/api/ai` (Zod validation, burst limit, quotas, global budget), `/api/ai/status`, AI assistant UI, summarizer page

## Phase 4 · Accounts, documents, quotas
- [x] Entitlements, quota logic, usage stores, billing abstraction — unit-tested
- [~] Supabase schema + RLS + storage policies (`supabase/migrations/0001_init.sql`) — not yet applied to a project
- [~] Magic-link login, auth callback, session proxy, sign-out
- [~] Dashboard: plan card, local recent activity, saved documents (upload/download/delete/favorite)
- [ ] Use the signed-in plan's file limits client-side (currently anonymous limits everywhere on the client)
- [ ] Sync CV drafts to `cv_documents` for signed-in users
- [ ] Shared (Upstash/Supabase) burst rate limiter for multi-instance production

## Phase 5 · Exam & Study AI
- [x] Question/choice parser (Latin, Armenian, Cyrillic letters) — unit-tested
- [~] Exam UI: multi-photo OCR → review/edit → study, Pro-gated AI explanations, export
- [ ] Practice-question generation (Pro)

## Phase 6 · Office
- [x] Provider abstraction + JWT — unit-tested
- [~] `/api/office/config` and `/api/office/callback` (needs a live Document Server)
- [ ] Editor page + dashboard "Open in editor" (see docs/OFFICE_INTEGRATION.md)

## Phase 7 · Quality & launch
- [~] Sitemap, robots, per-tool metadata, canonical URLs, JSON-LD (WebApplication, FAQPage, BreadcrumbList)
- [x] docs/DEPLOYMENT.md, .env.example
- [ ] **Run `npm install && npm run check` and fix anything it reports**
- [ ] Browser QA of every tool on mobile + desktop, light + dark, keyboard only
- [ ] Verify Tesseract.js downloads `hye` language data from its default CDN; otherwise self-host and set `NEXT_PUBLIC_TESSDATA_URL`
- [ ] Open Graph image (`app/opengraph-image.tsx`)
- [ ] Move heavy pdf-lib jobs to a Web Worker for very large files
- [ ] Lighthouse pass (performance, accessibility, SEO)
- [ ] E2E tests (Playwright) for merge, OCR, convert, CV export
