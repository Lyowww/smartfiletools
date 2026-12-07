# Editor Compatibility Matrix (verified status)

Levels: **Full** = edit + save valid file of same type · **Partial** = edits a subset, limits listed · **Preview** = view only · **None** = not supported.
"Tested" = exercised in the running app (manual/browser) or by automated tests in this repo. Round-trip fidelity with desktop Office is **not** verified.

| Format | Level | What is edited | Known loss / limits | Tested |
|---|---|---|---|---|
| TXT, MD, XML, SRT, VTT, YAML, LOG, INI, TOML, ENV | Full | CodeMirror 6 source editor: line numbers, folding, search/replace, bracket matching, multi-cursor | highlighting only for languages with a grammar; no autocomplete; Markdown has a live preview | JSON/MD in browser |
| JSON | Full | source + **tree editor kept in sync**, format/minify, inline error markers, YAML copy | no JSON-Schema validation yet; save blocked while invalid (drafts still autosave) | create, edit, tree edit, save, recover in browser |
| XML / YAML | Full | source, inline validation, format (XML/YAML), YAML↔JSON copy | no XSD/schema | unit tests for YAML/JSON helpers |
| JS/TS/JSX/TSX/PY/SQL/PHP/JAVA/C/C++/GO/RS/CSS/HTML-source and 20 more | Full | highlighted source editing; **never executed** | no formatter/autocomplete for code | grammar load only |
| HTML | Full | WYSIWYG, scripts stripped | external CSS not loaded | yes |
| RTF | Partial | as plain text | RTF styling dropped | no |
| DOCX | Partial | headings, paragraphs, lists, tables, inline styles via mammoth→HTML→docx | page layout, headers/footers, comments, tracked changes, some images/styles | create/save/reopen in browser |
| CSV, TSV | Full | cells, rows, columns, sort, filter, remove duplicates; exports neutralise formula injection (`=`,`+`,`@`) | up to 20k cells (no virtualisation); no column types/encoding detection | unit test for injection guard; grid via converter flow |
| XLSX | Partial | values of first sheet | **formulas, styles, charts, other sheets lost** | create/edit/save/reload/restore in browser |
| PPTX | Partial | slide titles + bullets | pictures/layout/theme lost; picture-only decks refused | opens only |
| PDF | Partial | text overlay, cover/highlight boxes, rotate/delete/reorder pages | cannot edit existing text; no real redaction; no forms; ≤40 pages | add text + save in browser |
| PNG/JPG/WEBP | Full | rotate/flip/crop/resize/filters/text | no layers/shapes/undo stack | rotate+B&W+save |
| GIF/BMP/AVIF/SVG | Partial | flattened, saved as PNG | animation/vector lost | no |
| MP3/WAV/MP4/WEBM… | Preview | playback | no trim/convert | no |
| ZIP | Preview | listing (300 entries) | no extraction | no |
| DOC/ODT/ODS/ODP/XLS/PPT/EPUB/TIFF/HEIC | None | — | needs ONLYOFFICE/Collabora or a decoder | — |

Automated tests: `tests/workspace.test.ts` (detection, honesty of capability notes, name sanitising). Persistence/versioning/export verified manually in Chrome (see EDITOR_TASKS.md).
