# SmartFileTools — Project Plan

> Everything you need to work with files, documents and AI — in one place.

## Phase 0 findings (2026-12-06)

- Repository was **empty** — greenfield project, nothing to preserve.
- Build environment had **no npm registry access**, so dependencies could not be installed and
  `next build` / ESLint could not run in the authoring session. Framework-independent modules
  (`src/lib/**`) were type-checked with `tsc` and unit-tested with `node:test` against real
  `pdf-lib`. All React/Next code was syntax-checked with esbuild but **not build-verified**.
  First thing to do locally: `npm install && npm run typecheck && npm run lint && npm test && npm run build`.

## Product decisions & assumptions

| Decision | Rationale |
|---|---|
| Browser-side processing for PDF, OCR, image conversion | Privacy (files never leave the device), zero server cost, no Vercel CPU/time limits. |
| pdf-lib for PDF writes, PDF.js for rendering/text | Mature, MIT/Apache, run in the browser. |
| Tesseract.js with `eng`, `rus`, `hye` traineddata | `hye` (Armenian) exists in the official tessdata repos. Known gap: the `hye` model does not include the ligature `և`, so OCR output must be reviewed. Quality is labelled "beta" for Armenian. |
| "Compress PDF" = structural re-save (object streams, metadata strip) | Honest: real image downsampling needs a raster pipeline. UI shows actual before/after size and says when no saving was possible. |
| CV export via the browser's print-to-PDF | pdf-lib standard fonts cannot render Armenian; printing uses web fonts with Armenian glyphs, giving selectable, ATS-friendly text. |
| Office editing = ONLYOFFICE Docs behind a provider interface, **disabled by default** | Needs a separately hosted Document Server (Docker). Never presented as Microsoft Office. |
| OpenRouter via server routes only, configurable model chain with fallback | Keys stay server-side; free models are rate-limited (20 req/min; 50 req/day per account, 1,000/day after a one-off $10 credit purchase), so a global daily budget is enforced. |
| No payment provider yet | `BillingProvider` interface + `plans.ts` pricing config only. |
| Own small UI primitives in the shadcn/ui style instead of the shadcn CLI | CLI could not run offline; components follow the same API conventions so shadcn can be adopted later. |

## Route map

| Route | Purpose | Status |
|---|---|---|
| `/` | Landing page | MVP |
| `/pdf` | PDF tools hub | MVP |
| `/pdf/[tool]` | merge, split, compress, rotate, reorder, watermark, extract, images-to-pdf, pdf-to-images, pdf-to-text, metadata | MVP |
| `/image-to-text` | OCR (eng/rus/hye) | MVP |
| `/armenian-ocr` | Armenian OCR landing + tool | MVP (beta quality) |
| `/convert` | Honest conversion matrix + tool | MVP (subset) |
| `/cv-builder` | CV Studio | MVP |
| `/ai` and `/ai/document-summarizer` | AI writing assistant | MVP (needs `OPENROUTER_API_KEY`) |
| `/exam-ai` | Practice-test OCR + question parser (free), AI explanations (Pro) | MVP |
| `/office` | Office workspace status / ONLYOFFICE integration | Flagged off |
| `/dashboard` | Recent activity, usage, plan | Shell (local history; Supabase when configured) |
| `/pricing`, `/privacy`, `/login` | Plans, privacy notice, auth | MVP |
| `/api/ai`, `/api/ai/status`, `/api/exam/explain`, `/api/office/config`, `/api/health` | Server routes | MVP |
| `/sitemap.xml`, `/robots.txt` | SEO | MVP |

## Prioritized MVP scope

1. **P0** Design system, layout, landing, navigation, theme.
2. **P0** PDF tools (all client-side), image→text OCR, image format conversion.
3. **P1** AI assistant with quotas; CV builder with print export; exam question parser.
4. **P1** Supabase auth + documents metadata + usage events + RLS.
5. **P2** Pro gating for exam AI, billing abstraction, ONLYOFFICE provider.
6. **P2** SEO content, structured data, tests, deployment docs.

## Risks

| Risk | Mitigation |
|---|---|
| OpenRouter free-model limits shared by **all** users of one key | `AI_GLOBAL_DAILY_LIMIT`, per-user quotas, clear "AI busy" state; buy credits or set paid fallback models for Pro. |
| Free model IDs change/disappear | Model chain from env, fallback on 404/429/5xx. |
| Armenian OCR accuracy | Labelled beta, mandatory review step, editable output; evaluate `calfa-ai/hye-tesseract` later. |
| Large PDFs freeze the main thread | Size caps per plan; PDF.js runs in its worker; Tesseract runs in its worker. |
| In-memory rate limits reset across serverless instances | `RateLimiter` interface; swap for Upstash/Supabase-backed limiter in production. |
| ONLYOFFICE licensing (AGPL v3; Community Edition historically capped at 20 simultaneous connections — recent 9.4 release notes report changes, verify) | Separate deployment, documented, flagged off. |
| Dependencies not build-verified in authoring session | First local run must execute the full check script. |
