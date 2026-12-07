# Universal Workspace — Architecture (as built)

Status date: 2026-12-07. This document describes what exists in the repository, not aspirations. See `EDITOR_TASKS.md` for what is open.

## Audit summary (existing product, preserved)
- Next.js 16 App Router + Turbopack, React 19, Tailwind v4, TypeScript, zod. i18n `[locale]` (en/hy/ru) with typed dictionaries.
- Auth + data: Supabase (`@supabase/ssr`). Migration `supabase/migrations/0001_init.sql` has `profiles`, `documents`, `activity`, `usage_events`, `cv_documents` with RLS; Storage bucket `user-files` behind `src/lib/storage` (server-generated paths `{userId}/{uuid}-{name}`, signed URLs).
- Dashboard (`/dashboard`) lists cloud documents for signed-in users (`saved-documents.tsx`).
- Tools: converter (156 pairs), PDF tools, OCR (Tesseract), CV Studio, AI assistant / Exam AI (OpenRouter, server-side key), AI File Translator, usage stats.
- **ONLYOFFICE** integration already exists but is flagged off (`NEXT_PUBLIC_FEATURE_OFFICE`, `/api/office/config|callback`, `src/lib/office`). It needs a separately hosted Document Server (`ONLYOFFICE_URL`, `ONLYOFFICE_JWT_SECRET`).
- Deployment: Vercel from GitHub `main`.

## Decisions
| Area | Decision | Why |
|---|---|---|
| Office-grade DOCX/XLSX/PPTX | **ONLYOFFICE Docs** via the existing provider, when a server is configured | Only real option for faithful OOXML round-trip; AGPL community edition must be self-hosted and licensing reviewed before SaaS use. Not enabled yet. |
| Built-in fallback editors | In-browser editors in `src/components/tools/shared/editors/` | Free, private, no server; honest about limits (see matrix). |
| Local persistence (this slice) | IndexedDB (`src/lib/workspace/store.ts`) | Works for everyone without sign-in; zero server cost. Cloud sync is a later step on the existing Supabase `documents` table. |
| File typing | Magic-byte sniffing + capability registry (`src/lib/workspace/registry.ts`) | Never trust extensions. |

Not evaluated in depth / not adopted yet: Univer, Monaco, Fabric/Konva, Yjs, FFmpeg.wasm. Each needs license + bundle review before adoption.

## What exists
```
registry.ts   detect(name, headBytes, zipEntries) → {ext, sniffed, mismatch, capability}; CAPABILITIES (honest support level + note)
store.ts      IndexedDB: files (metadata, stable UUID), blobs (`id:orig` never overwritten, `id:<rev>` revisions, newest 30 kept)
templates.ts  valid empty files: txt md json csv html docx xlsx pptx
workspace-browser.tsx   /workspace  grid/list, search, sort, tabs (All/Recent/Starred/Trash), new/upload/drag-drop, rename, duplicate, download, trash/restore/delete forever
editor-page.tsx         /workspace/[id]  shell: rename, save status, version history (restore = new revision), export menu, capability notes
viewer.tsx              audio/video playback, ZIP listing (no extraction), unsupported fallback
```
Editors reused inline: text (txt/md/json/xml/srt/vtt/yaml/log/rtf), grid (csv/tsv/xlsx), slides (pptx), rich (html/docx), image (png/jpg/webp/gif/bmp/avif/svg), pdf.

Save model: explicit **Save** creates a revision; the original upload is immutable; restoring an old version creates a new revision. Export menu offers only conversions present in `src/lib/convert/registry.ts`.

## Security (this slice)
- Everything stays in the browser; no new server endpoints, so no new server attack surface.
- Uploads are inspected by content; mismatches are renamed (e.g. PDF named `.txt` → `.pdf`); binary data is never opened in a text editor.
- File names sanitised (`safeName`); 100 MB per-file limit.
- HTML editing runs in a script-less, sandboxed iframe; scripts/handlers are stripped on save. ZIP listing is capped at 300 entries and never extracts.
- Workspace routes are `noindex` and disallowed in `robots.txt`.
- **Not yet done:** server-side ownership checks (no server storage yet), signed URLs, upload rate limits, malware scanning, sharing permissions.
