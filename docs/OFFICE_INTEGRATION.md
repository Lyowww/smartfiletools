# Office Workspace — ONLYOFFICE Docs integration

SmartFileTools does **not** contain an office editor and never presents one as Microsoft Office.
Real DOCX/XLSX/PPTX editing is delegated to **ONLYOFFICE Docs** (Document Server), which must run
as a **separate deployment** — it cannot run on Vercel.

## Status

| Piece | Status |
|---|---|
| `OfficeProvider` abstraction (`src/lib/office/provider.ts`) | Done, unit-tested |
| HS256 JWT signing/verification (`src/lib/office/jwt.ts`) | Done, unit-tested |
| `POST /api/office/config` — signed editor config for the caller's own document | Implemented, needs a live Document Server to test end-to-end |
| `POST /api/office/callback` — save callback (JWT-verified, host-allow-listed download) | Implemented, needs a live Document Server to test end-to-end |
| Editor page that mounts `DocsAPI.DocEditor` | **Not built yet** (flag `NEXT_PUBLIC_FEATURE_OFFICE=false` hides `/office`) |
| DOCX/XLSX/PPTX → PDF via the Conversion API | Not built; listed as "needs document server" in the converter |

## Licensing (verify before deploying)

- ONLYOFFICE Docs Community Edition is licensed under **GNU AGPL v3**. If you modify it and offer it over
  a network you must publish your modifications. Using it unmodified via its API is the common pattern.
- The Community Edition has historically been limited to **20 simultaneous connections** (each open
  editor tab counts). Release notes for 9.4 report licensing changes — check the current terms at
  onlyoffice.com before relying on either.
- Enterprise/Developer editions are commercial and lift the connection limit.

## Deploy the Document Server (example: a small VPS with Docker)

```bash
docker run -d --name onlyoffice --restart=always -p 443:443 \
  -e JWT_ENABLED=true -e JWT_SECRET="<long random secret>" \
  -v /srv/onlyoffice/data:/var/www/onlyoffice/Data \
  onlyoffice/documentserver
```

Put it behind HTTPS (the callback allow-list only accepts `https://` URLs on the same host as `ONLYOFFICE_URL`).
Recommended: 2 vCPU / 4 GB RAM minimum.

## Configure SmartFileTools

```
NEXT_PUBLIC_FEATURE_OFFICE=true
ONLYOFFICE_URL=https://docs.example.com
ONLYOFFICE_JWT_SECRET=<same secret as JWT_SECRET above>
NEXT_PUBLIC_SITE_URL=https://your-app.vercel.app   # Document Server calls /api/office/callback here
```

Supabase must be configured (documents live in the private `user-files` bucket; the Document Server
downloads them through 10-minute signed URLs).

## Remaining work (Phase 6)

1. Client page `/office/[documentId]` that loads `${ONLYOFFICE_URL}/web-apps/apps/api/documents/api.js`
   and calls `new DocsAPI.DocEditor("editor", config)` with the response of `/api/office/config`.
2. "Open in editor" action on DOCX/XLSX/PPTX rows in the dashboard.
3. Conversion API adapter for Office → PDF, then flip those rows in `src/lib/convert/registry.ts`
   to `available` when the office server is configured.
