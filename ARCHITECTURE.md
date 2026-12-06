# Architecture

## Layers

```
src/app/**            Routes (server components by default), API route handlers
src/components/ui     Reusable glass primitives (no business logic)
src/components/layout Header, mobile nav, footer, theme
src/components/tools  Client tool UIs — orchestrate lib/ services, own UI state only
src/lib/<domain>      Domain logic + processing adapters (pure TS, unit-tested)
src/lib/supabase      Data access (server/browser clients)
src/config            Site config, feature flags, env schema
supabase/migrations   SQL schema + RLS
```

Rules: UI never imports `lib/ai/openrouter` (server-only). Domain modules in `lib/core`, `lib/pdf/operations`,
`lib/plans`, `lib/exam`, `lib/convert/registry`, `lib/ai/fallback` have **no framework imports** so they are testable with plain Node.

## Module dependency map

```
tools registry (lib/seo/tools) ──► nav, landing, sitemap, tool pages, feature flags
components/tools/pdf ──► lib/pdf/operations (pdf-lib) ──► lib/core/files
                    └─► lib/pdf/render (pdfjs-dist, browser only)
components/tools/ocr ──► lib/ocr/tesseract (tesseract.js, browser) ──► lib/ocr/languages
components/tools/convert ──► lib/convert/registry + lib/convert/converters
components/tools/cv ──► lib/cv/model (+ print stylesheet)
components/tools/ai ──► POST /api/ai ──► lib/ai/service ──► lib/ai/openrouter ──► lib/ai/fallback
                                       └─► lib/plans/quota ──► lib/plans/entitlements
                                       └─► lib/security/rate-limit
components/tools/exam ──► lib/ocr + lib/exam/parse ──► POST /api/exam/explain (Pro)
/office ──► lib/office/provider ──► onlyoffice (JWT via node:crypto) | disabled
```

## Processing adapters

| Interface | Implementations |
|---|---|
| `OcrEngine` (`lib/ocr/types`) | `TesseractOcrEngine` (browser). Future: server OCR provider. |
| `AiProvider` (`lib/ai/types`) | `OpenRouterProvider`. |
| `OfficeProvider` (`lib/office/provider`) | `OnlyOfficeProvider`, `DisabledOfficeProvider`. |
| `StorageAdapter` (`lib/storage/types`) | `SupabaseStorageAdapter`, `NoopStorageAdapter` (local-only mode). |
| `RateLimiter` (`lib/security/rate-limit`) | `MemoryRateLimiter`. Future: Upstash. |
| `UsageStore` (`lib/plans/usage-store`) | `MemoryUsageStore`, `SupabaseUsageStore`. |
| `BillingProvider` (`lib/plans/billing`) | `NoBillingProvider` (manual Pro grants). |

## Database schema (Supabase)

See `supabase/migrations/0001_init.sql`.

- `profiles(id → auth.users, display_name, plan, plan_expires_at, created_at)`
- `documents(id, user_id, name, mime_type, size_bytes, storage_path, kind, favorite, created_at, updated_at, expires_at)`
- `activity(id, user_id, tool, action, meta jsonb, created_at)` — never stores document contents
- `usage_events(id, user_id, anon_key, feature, units, created_at)` — quota source of truth
- `cv_documents(id, user_id, title, data jsonb, locale, updated_at)`
- Storage bucket `user-files` (private), path `{user_id}/{uuid}-{safe_name}`

RLS: every table `user_id = auth.uid()`; `usage_events` insert only through service role from API routes;
`profiles.plan` is not user-writable (column privileges revoked, changed by service role/billing only).

## Entitlements

Single source: `src/lib/plans/entitlements.ts`. Plans `anonymous | free | pro`, each with
`maxFileMb`, `aiRequestsPerDay`, `aiMaxInputChars`, `ocrPagesPerJob`, feature booleans
(`examAi`, `cvAdvanced`, `documentAi`). Pricing display lives in `src/config/pricing.ts`.

## Security

- File validation: extension allow-list + magic-byte sniffing + per-plan size caps (`lib/core/files`).
- Safe filenames for downloads (`safeFileName`), no user-controlled paths server-side.
- No remote URL fetching anywhere; AI routes accept text only, validated with Zod and length-capped.
- Files are sent to AI only after an explicit user click; only extracted text is sent, never files.
- Logs contain request ids, feature and status — never document text.
- Security headers + CSP in `next.config.ts`.

## Deployment topology

```
Vercel (Next.js app + API routes)  ──►  Supabase (Postgres, Auth, Storage)
                                    ──►  OpenRouter (AI)
                                    ──►  ONLYOFFICE Document Server (optional, separate Docker host)
Browser: pdf-lib, PDF.js, Tesseract.js (traineddata from CDN or /public/tessdata)
```
