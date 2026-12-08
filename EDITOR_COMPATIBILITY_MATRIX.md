# Editor Compatibility Matrix (verified status)

Levels: **Full** = edit + save valid file of same type · **Partial** = edits a subset, limits listed · **Preview** = view only · **None** = not supported.
"Tested" = exercised in the running app (manual/browser) or by automated tests in this repo. Round-trip fidelity with desktop Office is **not** verified.

| Format | Level | What is edited | Known loss / limits | Tested |
|---|---|---|---|---|
| TXT, MD, XML, SRT, VTT, YAML, LOG, INI, TOML, ENV | Full | CodeMirror 6 source editor: line numbers, folding, search/replace, bracket matching, multi-cursor | highlighting only for languages with a grammar; no autocomplete; Markdown has a live preview | JSON/MD in browser |
| JSON | Full | source + **tree editor kept in sync**, format/minify, inline error markers, YAML copy | no JSON-Schema validation yet; save blocked while invalid (drafts still autosave) | create, edit, tree edit, save, recover in browser |
| XML / YAML | Full | source, inline validation, format (XML/YAML), YAML↔JSON copy | no XSD/schema | unit tests for YAML/JSON helpers |
| JS/TS/JSX/TSX/PY/SQL/PHP/JAVA/C/C++/GO/RS/CSS/HTML-source and 20 more | Full | highlighted source editing; **never executed** | no formatter/autocomplete for code | grammar load only |
| HTML | Full | Visual site builder: templates, blocks, layers, inspector (type/layout/size/appearance/position/attributes), drag-resize/move, responsive preview, custom CSS/JS, ZIP import, HTML+CSS+JS+assets ZIP export | no per-breakpoint styles (edits are inline), scripts never run in the editor (Preview runs them sandboxed) | create/edit/save/reopen/export in browser |
| RTF | Partial | as plain text | RTF styling dropped | no |
| DOCX | Full (editable features) | Tiptap Word-style editor: fonts, sizes, colours, highlight, alignment, line spacing, lists, tables (merge/split/shading), images, links, find/replace, page size/orientation/margins, header/footer, page numbers, outline, print | original headers/footers, comments, tracked changes, text boxes, complex layout are not carried over | create/save/reopen in browser |
| CSV, TSV | Full | cells, rows, columns, sort, filter, remove duplicates; exports neutralise formula injection (`=`,`+`,`@`) | up to 20k cells (no virtualisation); no column types/encoding detection | unit test for injection guard; grid via converter flow |
| XLSX | Full (editable features) | Univer engine: formulas, multiple sheets, formats, merges, freeze, filter, sort, find & replace, comments, links, pictures, conditional formatting, data validation; existing charts are kept and column/bar/line/pie charts can be added | pivot tables, macros, slicers, table definitions, named ranges, shapes, sparklines (the editor warns when a file has them) | unit round-trips + save/reload in browser |
| PPTX | Full (editable features) | slide editor: text boxes, shapes, pictures, tables, layouts, themes, backgrounds, notes, snapping, undo/redo, present mode; PPTX import parses text/shape/picture/table/notes | animations, transitions, charts, SmartArt, gradients/effects, per-word formatting inside one box | export unit test + create/edit/save/reopen in browser |
| PDF | Full (editable features) | rewrite existing text line by line, add text, cover/highlight boxes, rotate/delete/reorder pages | a rewrite covers the old text (it is not removed from the file) and uses Noto Sans; no real redaction; no forms; ≤150 pages | edit existing text in browser |
| PNG/JPG/WEBP | Full | rotate/flip/crop/resize/filters/text | no layers/shapes/undo stack | rotate+B&W+save |
| GIF/BMP/AVIF/SVG | Partial | flattened, saved as PNG | animation/vector lost | no |
| MP3/WAV/MP4/WEBM… | Preview | playback | no trim/convert | no |
| ZIP | Preview | listing (300 entries), download of single files | no editing inside the archive | no |
| DOC/ODT/ODS/ODP/XLS/PPT/EPUB/TIFF/HEIC | None | — | needs ONLYOFFICE/Collabora or a decoder | — |

Automated tests: `tests/workspace.test.ts` (detection, honesty of capability notes, name sanitising). Persistence/versioning/export verified manually in Chrome (see EDITOR_TASKS.md).

## Fidelity notes (December 2026)

- **DOCX** is read by `src/lib/convert/docx-read.ts` (editor, preview and converters). Kept: headings, fonts, sizes, colours, highlight, alignment, line spacing, links, nested lists, quotes, code, tables with merged cells, images, page breaks, page size, margins, header, footer and page numbers. Not kept: comments, tracked-change history, floating layout, columns, custom heading looks.
- **Document → PDF** has selectable text. Slides, and scripts the bundled fonts can't draw (Chinese, Arabic, emoji and the like), are rendered as pictures.
- **XLSX → other formats** reads every sheet; CSV, TSV and JSON produce one file per sheet.
- **Website ZIP import** edits one page: `index.html` (or the first HTML file). Other pages in the archive are not carried over.
- **AI editing** (document, website, text/code, spreadsheet, slides, PDF) sends the file text to the AI provider only when the user presses Apply; daily fair-use limits apply. The image editor has no AI editing.
