# Publishing websites

Signed-in users can publish a page from the website builder (**Publish** in the toolbar) to
`name.<your sites domain>`, and connect their own domain. Everything else in the app still works without an account.

How it works: the page is stored in Supabase (`sites` table). One wildcard domain points at this same Vercel
project; `src/proxy.ts` sees the Host header and `src/app/sites-serve/route.ts` returns the stored page in a
sandbox (own scripts run, but with no access to this app, cookies or storage). Custom domains are added to the
Vercel project through the Vercel API, which also issues the HTTPS certificates.

## What you need to provide

| Setting | Where it comes from | Needed for |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API | accounts and storing sites |
| Migration `supabase/migrations/0002_sites.sql` | run in the Supabase SQL editor | the `sites` and `site_domains` tables |
| `NEXT_PUBLIC_SITES_DOMAIN` = `smartfiletools.app` | your domain | `name.smartfiletools.app` links |
| Wildcard domain `*.smartfiletools.app` on the Vercel project | see below | those links being reachable over HTTPS |
| `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, optional `VERCEL_TEAM_ID` | Vercel account token, project Settings → General | users connecting their own domains |

## Wildcard subdomains on Vercel

1. Vercel project → Settings → Domains → add `smartfiletools.app` and `*.smartfiletools.app`.
2. A wildcard certificate needs Vercel to answer DNS for the domain: at your registrar set the nameservers
   of `smartfiletools.app` to `ns1.vercel-dns.com` and `ns2.vercel-dns.com`. (Without this Vercel refuses the wildcard.)
3. Set `NEXT_PUBLIC_SITES_DOMAIN=smartfiletools.app` in the Vercel environment and redeploy.
4. If the app itself is reachable on other hostnames (a `www` or another alias), list them in `SITES_MAIN_HOSTS`.
   `www.smartfiletools.app`, `localhost` and `*.vercel.app` are always treated as the app.

## Custom domains for users

Users add a domain in the Publish dialog or Dashboard → My websites. The app adds it to the Vercel project, shows
the verification and DNS records, and re-checks on request. Two ways, both shown to the user:

- **Records (recommended):** apex → `A 76.76.21.21`; `www`/subdomain → `CNAME cname.vercel-dns.com`.
- **Nameservers:** move the whole domain to `ns1.vercel-dns.com` / `ns2.vercel-dns.com`.

A domain starts `pending` and serves the site only once Vercel reports it verified and correctly configured (`active`).
A domain that belongs to another Vercel project must be removed from there first.

## Limits and safety

- Free accounts: 3 websites, Pro: 25 (`SITE_LIMIT` in `src/lib/sites/config.ts`). Up to 5 custom domains per user. 3 MB per page.
- Published pages are served with a `sandbox` CSP and no cookies from this app, so a user's scripts cannot reach other users' sessions.
- Reserved addresses (`www`, `api`, `admin`, …) can't be claimed. Review `RESERVED_SLUGS` for your own names.

## Local development

Leave `NEXT_PUBLIC_SITES_DOMAIN` empty. A published site `demo` opens at `http://demo.localhost:3000` (browsers resolve `*.localhost`).
Custom domains need real DNS and the Vercel token, so test those on a deployment.
