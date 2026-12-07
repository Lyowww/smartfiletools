# Editor Implementation Plan

Principle: vertical slices that are edit → save → reload → export tested before moving on.

1. **Foundation (done, this slice):** registry/sniffing, local store with immutable original + revisions, workspace browser, editor shell, honest capability notes.
2. **Autosave (done):** frame-level dirty tracking → debounced draft; recovery banner; unsaved warning. Open: multi-tab conflicts.
3. **Code/data editors (done):** CodeMirror 6 chosen over Monaco — MIT, modular (each grammar lazy-loaded), no web-worker/CSP complications; Monaco remains an option if IntelliSense is needed. Open: JSON Schema, diff view, virtualised CSV.
4. **Spreadsheet engine:** evaluate Univer (Apache-2.0 core) for formulas/multi-sheet; keep current grid as fallback until it round-trips XLSX formulas.
5. **PDF:** real page thumbnails, annotations (highlight/underline/draw), form filling (pdf-lib), true redaction (rasterise or content-stream removal) — needs design.
6. **Image:** adopt Konva/Fabric for layers/shapes/undo.
7. **Cloud sync + sharing:** map workspace files to Supabase `documents` + Storage; per-user RLS; signed URLs; share links; cross-user tests.
8. **ONLYOFFICE:** deploy Document Server (Docker, ≥4 GB RAM VPS), enable `NEXT_PUBLIC_FEATURE_OFFICE`, route docx/xlsx/pptx to it; review AGPL/SaaS terms first.
9. **AI in editors, Google Drive, media tools, collaboration (Yjs):** later; each explicit-consent and server-keyed.
