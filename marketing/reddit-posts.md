# Reddit drafts

Rules for all four:
- Post from your own account, say plainly that you made it, and answer every comment (the first 2 hours matter most).
- Space the posts out over several days, one subreddit per day at most. Do not post the same text twice.
- Never ask for upvotes, never use a second account, and don't drop links in unrelated threads.
- Read each subreddit's current rules and pinned posts first. Everything marked `TODO: verify` below is a reminder to check, not a statement of the rule.
- Replace `[LINK]` with the page you want people to see. Add `?utm_source=reddit&utm_medium=post` if you want to measure it.
- Post r/chrome_extensions only after the Chrome Web Store listing is approved (you need the store URL).

---

## 1. r/InternetIsBeautiful

**Rules to check (`TODO: verify`):** the link-post format and whether titles must be just the site's name or a short description; limits on self-promotion or "I made this"; whether sites that need sign-up, paywalls or ads are allowed; how often one site may be posted.

**Title (neutral, no hype):**
`SmartFileTools: free PDF tools, converters and OCR that run in your browser (no sign-up, no upload)`

**Link:** `[LINK]` (the home page, `https://www.smartfiletools.app/en`)

**First comment (as the maker):**
> I built this. The PDF tools, file converter, OCR and CV builder run in your browser, so your files aren't uploaded. There's no sign-up and no watermark. It also reads Armenian text (beta quality, the open Tesseract model, so please proofread). Happy to hear what's missing.

---

## 2. r/SideProject

**Rules to check (`TODO: verify`):** the posting template (if any), whether a "what I learned" angle is expected, limits on links in the body, and flair requirements.

**Title:** `I built a free PDF/OCR toolkit that runs in the browser, with Armenian text recognition`

**Body:**
> Hi all, I'm Lyova, a developer in Yerevan. I made SmartFileTools because I kept wanting a free tool for everyday file jobs (merge/split PDFs, convert formats, read text from a photo) that doesn't need an account or an upload.
>
> **What it is:** PDF tools, a converter between common document and image formats, OCR (English, Russian and Armenian), a CV builder and a few AI helpers. Interface in English, Armenian and Russian.
>
> **How it works:** most tools run in the browser (pdf-lib, pdf.js, Tesseract.js), so files don't leave your device. AI features send only the text you submit and have a small free daily limit.
>
> **Stack:** Next.js, Supabase, OpenRouter, Vercel.
>
> **Honest limits:** Armenian OCR is beta; "Optimize PDF" is lossless only, so photo-heavy PDFs may not shrink; files are capped at 25 MB in the browser tools.
>
> There's also a free API (key on the developers page) and an MCP server. I'd love feedback, especially on what you'd expect a tool like this to do that it doesn't.
>
> [LINK]

---

## 3. r/chrome_extensions

**Rules to check (`TODO: verify`):** whether self-promotion posts are allowed and how often; whether a Web Store link is required; whether open-source or a privacy statement is expected; flair.

**Post only after the store listing is live.**

**Title:** `I made an extension that reads text from images (including Armenian) on your device, plus screenshot-to-text and AI text help`

**Body:**
> I'm the developer. SmartFileTools for Chrome lets you:
> - right-click an image → get its text (Armenian, English, Russian) with OCR that runs inside the extension, so the image isn't uploaded
> - press Alt+Shift+S and drag over any area to read it (handy for slides and videos)
> - select text → translate/improve it with AI (sent only when you press Run)
> - save the page as PDF through the browser's print dialog
>
> **Permissions:** contextMenus, activeTab, scripting, storage, and one host (smartfiletools.app). No "all websites" access, no remote code (the OCR engine and language data are bundled), no analytics in the extension.
>
> **Limits:** Armenian is beta quality; the first OCR run takes a few seconds while the engine starts; AI has a small free daily limit.
>
> Store link: [STORE URL]. Feedback on the permissions and UX is very welcome.

---

## 4. r/Armenia

**Rules to check (`TODO: verify`):** the language rules (English only? Armenian allowed?), whether self-promotion and "I made" posts are allowed and any flair like "Tech" or "Self-promotion", and whether links to personal projects need mod approval.

**Title (English; make an Armenian version if the rules allow):**
`I made a free tool that reads Armenian text from photos and scans (no upload, beta)`

**Body:**
> Hi, I'm from Yerevan. I made a free website, SmartFileTools, with an Armenian OCR: choose a photo or scan with Armenian text and it recognises it in your browser, without uploading the image. It's beta quality (the open Tesseract model), so it works best on clear printed text and the letter «և» is often misread, so please proofread.
>
> The site also has PDF tools, a file converter and a CV builder in Armenian, Russian and English. No sign-up, no watermark.
>
> If you try it, I'd really like to know which kinds of documents work badly (old prints, forms, phone photos?) so I can look into it.
>
> [LINK to /hy/armenian-ocr]

**Armenian version of the body (check wording before posting):**
> Բարև, ես Երևանից եմ։ Ստեղծել եմ SmartFileTools անվճար կայքը՝ հայերեն OCR-ով. ընտրեք հայերեն տեքստով նկար կամ սկան, և այն կճանաչվի ձեր բրաուզերում՝ առանց նկարը վերբեռնելու։ Սա բետա է (բաց Tesseract մոդել), ուստի ամենալավն աշխատում է հստակ տպագիր տեքստի վրա, իսկ «և» տառը հաճախ սխալ է կարդում, այնպես որ խնդրում եմ սրբագրել։
>
> Կայքում կան նաև PDF գործիքներ, ֆայլերի փոխարկիչ և CV ստեղծող՝ հայերեն, ռուսերեն և անգլերեն։ Առանց գրանցման և ջրանշանի։
>
> Եթե փորձեք, շատ կուզենայի իմանալ, թե ինչ փաստաթղթերի վրա է վատ աշխատում (հին տպագրություն, ձևեր, հեռախոսի լուսանկարներ՞)։
