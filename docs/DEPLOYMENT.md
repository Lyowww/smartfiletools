# Deployment (Vercel)

The web app is a standard Next.js App Router project and deploys to Vercel as-is.
External services it can use — all optional for the MVP:

| Service | Needed for | Hosted where |
|---|---|---|
| Supabase | Accounts, saved documents, durable usage quotas | supabase.com (free tier works) |
| OpenRouter | AI assistant, CV improve, exam explanations | openrouter.ai |
| ONLYOFFICE Docs | Office editing (flagged off) | **Separate server** — not Vercel. See `OFFICE_INTEGRATION.md` |

Without any of them, PDF tools, OCR, conversions and the CV builder still work (they run in the browser).

## 1. Local check

```bash
npm install
cp .env.example .env.local      # fill in what you have
npm run check                   # typecheck + lint + unit tests + production build
npm run dev
```

## 2. Supabase

1. Create a project. Copy **Project URL**, **anon key** and **service_role key** (Settings → API).
2. SQL editor → run `supabase/migrations/0001_init.sql`.
3. Auth → URL configuration: Site URL = your production URL; add `https://<your-domain>/auth/callback`
   (and `http://localhost:3000/auth/callback` for dev) to Redirect URLs.
4. Optional: enable `pg_cron` and schedule `select public.purge_old_usage()` daily.
5. Grant Pro manually (until billing exists):
   `update profiles set plan = 'pro', plan_expires_at = now() + interval '30 days' where id = '<user uuid>';`

## 3. OpenRouter

1. Create an API key.
2. Pick models from https://openrouter.ai/models (filter by price = 0 for free models) and set
   `OPENROUTER_MODELS` as a comma-separated fallback list. Model IDs change — verify them.
3. Free-model limits are per OpenRouter **account**, shared by all your users: 20 requests/minute and
   50/day (1,000/day after a one-time purchase of at least $10 in credits). Set `AI_GLOBAL_DAILY_LIMIT`
   below that number so users see a clear "AI at capacity" message instead of provider errors.

## 4. Vercel

1. Import the repository. Framework preset: **Next.js**. Build command `npm run build`, output default.
2. Node.js version: 20.x or 22.x.
3. Environment variables (Production + Preview):

| Variable | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | e.g. `https://smartfiletools.vercel.app` — canonical URLs, sitemap |
| `ANON_KEY_SALT` | yes | long random string |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | for accounts | |
| `SUPABASE_SERVICE_ROLE_KEY` | for durable quotas | server only — never prefix with `NEXT_PUBLIC_` |
| `OPENROUTER_API_KEY`, `OPENROUTER_MODELS` | for AI | |
| `OPENROUTER_PRO_MODELS` | optional | tried first for Pro users |
| `AI_GLOBAL_DAILY_LIMIT` | recommended | default 45 |
| `NEXT_PUBLIC_TESSDATA_URL` | optional | self-hosted OCR language data |
| `NEXT_PUBLIC_FEATURE_EXAM_AI` | optional | default on |
| `NEXT_PUBLIC_FEATURE_OFFICE`, `ONLYOFFICE_URL`, `ONLYOFFICE_JWT_SECRET` | optional | requires separate Document Server |

4. Deploy. Verify `/api/health` shows the integrations you configured as `true`.

## Notes

- Heavy processing (PDF, OCR, image conversion) runs in the browser, so Vercel functions only handle
  short AI and auth requests (`maxDuration` 60 s on `/api/ai`).
- Without `SUPABASE_SERVICE_ROLE_KEY`, quotas fall back to in-memory counters that reset per
  serverless instance — acceptable for testing, not for production.
- The CSP in `next.config.ts` allows jsDelivr because Tesseract.js loads its worker, WASM core and
  language data from there by default. Self-host them and tighten the CSP if you prefer.
