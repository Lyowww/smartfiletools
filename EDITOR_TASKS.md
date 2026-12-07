# Editor Tasks

Legend: [x] done and verified · [~] partly done · [ ] open

## Phase 1 — Foundation
- [x] Repository audit (see UNIVERSAL_WORKSPACE_ARCHITECTURE.md)
- [x] Content-based file detection + capability registry (7 unit tests)
- [x] Local file model: stable ID, immutable original, revisions (max 30), restore-as-new-revision, trash/restore/delete
- [x] Workspace browser `/workspace`: grid/list, search, sort, All/Recent/Starred/Trash, create (8 types), upload, drag-drop, rename, duplicate, download
- [x] Editor shell `/workspace/[id]`: rename, save status, version history, export menu (only real conversions), limitations banner
- [x] Viewers: audio/video, ZIP listing, unsupported fallback
- [x] Browser-verified: create XLSX → edit cell → Save (v1) → reload → value persisted → history shows v1 + original → restore → v2; upload mismatch rename (PDF named .txt → .pdf); binary file not opened as text (fixed after finding it was)
- [ ] Folders, multi-select, bulk download, content search, file-owner/status columns, thumbnails
- [x] Autosave (2.5 s debounce → draft, not a revision), "Draft autosaved" status, refresh recovery banner (Restore/Discard), unsaved-changes warning — verified in browser; PDF editor opts out (heavy) and saves explicitly
- [ ] Multi-tab conflict handling (last write wins today)
- [x] CodeMirror 6 source editor (MIT) with lazy grammars, lint markers for JSON/XML/YAML, JSON tree ↔ source sync, format/minify, Markdown preview — verified in browser
- [x] CSV/TSV grid: sort, filter, remove duplicates; CSV formula-injection guard (unit-tested)
- [ ] JSON Schema validation, JSON diff, XML→JSON, encoding detection, virtualised large CSV
- [ ] Cloud storage/sync for signed-in users, share links, permissions, cross-user tests
- [ ] Import from URL (needs SSRF-safe fetch)

## Later phases — not started
Monaco/JSON tree/XML/YAML validation · Univer spreadsheet engine + formulas · PPTX with layouts/shapes · PDF annotations/forms/true redaction · layered image editor · audio/video trim · AI in editors · Google Drive · collaboration · ONLYOFFICE deployment · E2E tests · accessibility audit · SEO pages for editors.

## Delivered in the "full workspace" pass
- [x] Opaque menus (`menu-surface`)
- [x] XLSX: Univer spreadsheet engine + ExcelJS round-trip (formulas, sheets, formats, merges, freeze panes)
- [x] DOCX: Tiptap Word-style editor, mammoth import, extended `htmlToDocx` (fonts, colours, alignment, spacing, links, merged cells, header/footer, page numbers, page size)
- [x] PPTX: slide model (`src/lib/workspace/deck.ts`), editor, present mode, PPTX import/export
- [x] HTML: visual site builder, templates, blocks, ZIP import, HTML+CSS+JS+assets ZIP export
- [ ] Real-time collaboration, comments, tracked changes, charts (spreadsheet and slides), slide animations, per-breakpoint responsive CSS, ONLYOFFICE deployment
