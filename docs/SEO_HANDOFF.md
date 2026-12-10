# SEO hand-off (10 December 2026)

## 1. URLs to submit

Google Search Console → URL Inspection → Request indexing (Google allows only a handful a day, so start from the top).
Bing Webmaster Tools → URL Submission accepts the whole list. Also resubmit `https://www.smartfiletools.app/sitemap.xml` in both.

### First
```
https://www.smartfiletools.app/hy/cv-builder
https://www.smartfiletools.app/ru/cv-builder
https://www.smartfiletools.app/en/armenian-cv-builder
https://www.smartfiletools.app/en/cv-builder
https://www.smartfiletools.app/hy/cv
https://www.smartfiletools.app/hy
https://www.smartfiletools.app/ru
https://www.smartfiletools.app/en
```

### New CV pages
```
https://www.smartfiletools.app/hy/cv/guides/write-cv-in-armenian
https://www.smartfiletools.app/hy/cv/guides/first-job-cv
https://www.smartfiletools.app/hy/cv/guides/translate-cv
https://www.smartfiletools.app/hy/cv/guides/cv-vs-resume-armenia
https://www.smartfiletools.app/hy/cv/free-cv-builders-armenia
https://www.smartfiletools.app/hy/cv/examples/software-developer
https://www.smartfiletools.app/hy/cv/examples/accountant
https://www.smartfiletools.app/hy/cv/examples/student-first-job
https://www.smartfiletools.app/hy/cv/examples/teacher
https://www.smartfiletools.app/hy/cv/examples/sales-manager
https://www.smartfiletools.app/hy/cv/examples/designer
https://www.smartfiletools.app/hy/cv/examples/nurse
https://www.smartfiletools.app/hy/cv/examples/customer-support
https://www.smartfiletools.app/ru/cv
https://www.smartfiletools.app/ru/cv/guides/write-cv-in-armenian
https://www.smartfiletools.app/ru/cv/guides/first-job-cv
https://www.smartfiletools.app/ru/cv/guides/translate-cv
https://www.smartfiletools.app/ru/cv/guides/cv-vs-resume-armenia
https://www.smartfiletools.app/ru/cv/free-cv-builders-armenia
https://www.smartfiletools.app/ru/cv/examples/software-developer
https://www.smartfiletools.app/ru/cv/examples/accountant
https://www.smartfiletools.app/ru/cv/examples/student-first-job
https://www.smartfiletools.app/ru/cv/examples/teacher
https://www.smartfiletools.app/ru/cv/examples/sales-manager
https://www.smartfiletools.app/ru/cv/examples/designer
https://www.smartfiletools.app/ru/cv/examples/nurse
https://www.smartfiletools.app/ru/cv/examples/customer-support
https://www.smartfiletools.app/en/cv
https://www.smartfiletools.app/en/cv/guides/write-cv-in-armenian
https://www.smartfiletools.app/en/cv/guides/first-job-cv
https://www.smartfiletools.app/en/cv/guides/translate-cv
https://www.smartfiletools.app/en/cv/guides/cv-vs-resume-armenia
https://www.smartfiletools.app/en/cv/free-cv-builders-armenia
https://www.smartfiletools.app/en/cv/examples/software-developer
https://www.smartfiletools.app/en/cv/examples/accountant
https://www.smartfiletools.app/en/cv/examples/student-first-job
https://www.smartfiletools.app/en/cv/examples/teacher
https://www.smartfiletools.app/en/cv/examples/sales-manager
https://www.smartfiletools.app/en/cv/examples/designer
https://www.smartfiletools.app/en/cv/examples/nurse
https://www.smartfiletools.app/en/cv/examples/customer-support
```

### Changed tool pages
```
https://www.smartfiletools.app/hy/armenian-ocr
https://www.smartfiletools.app/ru/armenian-ocr
https://www.smartfiletools.app/en/armenian-ocr
https://www.smartfiletools.app/hy/pdf/merge
https://www.smartfiletools.app/ru/pdf/merge
https://www.smartfiletools.app/en/pdf/merge
https://www.smartfiletools.app/hy/pdf/compress
https://www.smartfiletools.app/ru/pdf/compress
https://www.smartfiletools.app/en/pdf/compress
https://www.smartfiletools.app/hy/translate
https://www.smartfiletools.app/ru/translate
https://www.smartfiletools.app/en/translate
```

## 2. Pages needing native review

Armenian (search the code for `TODO: native review`):
- `/hy/cv-builder` — `src/content/cv/landing.ts`
- `/hy/cv` and shared labels — `src/content/cv/ui.ts`
- `/hy/cv/examples/*` (8 pages) — `src/content/cv/examples-hy.ts`
- `/hy/cv/guides/*` (4 pages) — `src/content/cv/guides-hy.ts`
- `/hy/cv/free-cv-builders-armenia` — `src/content/cv/compare.ts`
- `/hy` (new CV and OCR sections) — `src/components/marketing/home-highlights.tsx`
- New FAQ on `/hy/armenian-ocr`, `/hy/pdf/merge`, `/hy/pdf/compress`, `/hy/translate` — `src/content/tool-faqs.ts`
- The one-line description — `oneLiner` in `src/i18n/dict/hy.ts`

Russian: the same set under `/ru/` (`examples-ru.ts`, `guides-ru.ts`, and `ru` blocks in the files above).

In the examples, check university and school names and accounting software names in particular.

## 3. TODOs for you

Facts for the comparison page (`src/content/cv/compare.ts`; until confirmed the page says "not stated" / "not checked"):
- Staff.am: CV languages, sign-up requirement, export formats, AI features of the builder.
- Job.am: CV languages, sign-up requirement, export format, AI features.
- HR Drone: CV languages, export formats.
- CVweb: sign-up requirement, AI features.
- FlowCV: Armenian and Russian support.
- Canva: every cell (their site refused the automated check).
- After checking, update `COMPARE_CHECKED`.

Social links (Organization `sameAs`): set in Vercel, then redeploy:
`NEXT_PUBLIC_SAMEAS_GITHUB`, `NEXT_PUBLIC_SAMEAS_LINKEDIN`, `NEXT_PUBLIC_SAMEAS_PRODUCTHUNT`.

Check that `NEXT_PUBLIC_SITE_URL` in Vercel is `https://www.smartfiletools.app`.

When CV content changes, bump `CV_MODIFIED` in `src/lib/cv/routes.ts`. After changing a template or example, run `npx tsx scripts/cv-screenshots.tsx`.

## 4. Off-site checklist

Post as yourself, say you built it, follow each group's rules, and don't ask for votes.

- [ ] **Google Search Console**: add the `smartfiletools.app` domain property (DNS verification), submit the sitemap, request indexing.
- [ ] **Bing Webmaster Tools**: import from Search Console, submit the sitemap. Bing's index also feeds Copilot and ChatGPT search.

### Product Hunt (English)
> **SmartFileTools CV Studio: free CV builder for Armenian, Russian and English**
> I'm a developer in Yerevan. I built a browser-based CV builder that handles Armenian properly: 33 templates, PDF and Word export, no sign-up, no watermark. AI can rewrite or translate your CV (with a daily limit). It sits alongside free PDF tools and Armenian OCR. I'd love your feedback.

### AlternativeTo (English; list as an alternative to FlowCV, Canva resume builder, Staff.am CV builder)
> Free online CV builder and file toolkit. Write CVs in Armenian, Russian or English with 33 templates, export to PDF or Word, no account required. Optional AI rewriting and translation with a daily limit. Also includes PDF tools, a file converter and Armenian OCR.

### GitHub README for the public API (English)
> # SmartFileTools API
> Free REST API and MCP server for PDF, data and CV files. Create a key at https://www.smartfiletools.app/en/developers. OpenAPI description: https://www.smartfiletools.app/api/v1/openapi.json.
> Include one working `curl` example copied from the docs page, the rate limits, and a link to the website. Add the repository URL to `NEXT_PUBLIC_SAMEAS_GITHUB`.

### Reddit r/armenia (English)
> **I made a free CV builder that works in Armenian**
> Many CV builders break Armenian letters or hide the download behind a paywall, so I made one in the browser: Armenian, Russian and English, 33 templates, PDF/Word, no sign-up. AI translation has a daily limit and you should proofread it. What is missing for job hunting here? https://www.smartfiletools.app/en/armenian-cv-builder

### Armenian Facebook and Telegram job groups (Armenian)
> Բարև բոլորին։ Ստեղծել եմ անվճար առցանց CV կազմող, որն աշխատում է հայերեն, ռուսերեն և անգլերեն։ 33 ձևանմուշ, ներբեռնում PDF կամ Word, առանց գրանցման և ջրանշանի։ Կա նաև AI օգնական (օրական սահմանաչափով)։ Ուրախ կլինեմ լսել ձեր կարծիքը՝ https://www.smartfiletools.app/hy/cv-builder

### Student groups, YSU and AUA career centres (Armenian; use English for AUA)
> Բարև Ձեզ։ Ես SmartFileTools-ի հեղինակն եմ։ Այն անվճար առցանց ծառայություն է, որով ուսանողները կարող են հայերեն կամ անգլերեն CV կազմել առանց գրանցման։ Ունենք նաև ուսանողի CV-ի օրինակ և ուղեցույց առաջին աշխատանքի համար՝ https://www.smartfiletools.app/hy/cv/guides/first-job-cv ։ Եթե օգտակար համարեք, կարո՞ղ եք ավելացնել ձեր ռեսուրսների ցանկում։

> Hello, I built SmartFileTools, a free browser-based CV builder with Armenian, Russian and English support and no sign-up. We also have a student CV example and a first-job guide: https://www.smartfiletools.app/en/cv/guides/first-job-cv. Would you consider adding it to your student resources?

### TUMO community (Armenian)
> Բարև։ Եթե պատրաստում եք ձեր առաջին CV-ն կամ պրակտիկայի դիմումը, ահա անվճար գործիք՝ հայերեն և անգլերեն ձևանմուշներով, առանց գրանցման՝ https://www.smartfiletools.app/hy/cv/examples/student-first-job

### Repat resource lists (Russian or English)
> Переезжаете в Армению и нужно резюме на армянском? SmartFileTools — бесплатный онлайн-конструктор: напишите резюме на русском или английском, переведите с помощью ИИ на армянский и проверьте перевод. Без регистрации: https://www.smartfiletools.app/ru/cv-builder

> Moving to Armenia and need your CV in Armenian? SmartFileTools is a free online CV builder: write it in English, translate it with AI, proofread and download. No account: https://www.smartfiletools.app/en/armenian-cv-builder
