# SmartFileTools

Everything you need to work with files, documents and AI — in one place.

PDF tools, image-to-text OCR (English, Russian, Armenian), file conversion, a CV builder,
an AI writing assistant and practice-test study tools. File processing runs in the browser.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
npm run check          # typecheck + lint + tests + build
```

Everything except AI and accounts works with an empty `.env.local`.

## Docs

- `PROJECT_PLAN.md` — decisions, route map, scope, risks
- `ARCHITECTURE.md` — layers, adapters, schema, security
- `TASKS.md` — progress checklist
- `docs/DEPLOYMENT.md` — Vercel + Supabase + OpenRouter setup
- `docs/OFFICE_INTEGRATION.md` — ONLYOFFICE Docs (separate server)

## Stack

Next.js (App Router) · TypeScript strict · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage, RLS) ·
Zod · pdf-lib · PDF.js · Tesseract.js · docx · OpenRouter (server-side only).
