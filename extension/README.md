# SmartFileTools Chrome extension

Manifest V3 extension for https://www.smartfiletools.app. Built with [WXT](https://wxt.dev) (a Vite-based extension toolkit) and TypeScript. It lives in its own package, so the website's `npm run build` is not affected.

## What it does

Version 2.0 works in Chrome's side panel, without opening the website.

| Side panel tab | What it does | Where it runs |
|---|---|---|
| Convert | PDF: compress, to Word, to text, to JPG/PNG, split, extract pages, rotate, merge. Images: to PDF, change format | On your device |
| AI | Translate, improve, summarize, rewrite, explain, key points, humanize, AI detection, ask a question | The text is sent to `https://www.smartfiletools.app/api/ai` only after you press an action |
| Scan | Screenshot area or picture → text (Armenian, English, Russian) | On your device (bundled Tesseract OCR) |
| Website | Explains the website builder and links to it | Links open smartfiletools.app |

Right-click an image or selected text, or press `Alt+Shift+S`, and the result opens in the side panel. The toolbar popup opens the panel, saves the page as PDF and links to the website's tools.

Languages: English, Armenian, Russian (switch in the popup or the panel; the default follows the browser language).

### Save as PDF: trade-offs
- **Print dialog (used here):** no extra permission, works offline, respects the page's print styles, text stays selectable. The user clicks "Save" in the print window, and some pages have poor print layouts.
- **Server-side rendering:** looks like the screen, but the page (possibly private, logged-in content) would have to be sent to a server, and the site has no such endpoint.
- **`chrome.debugger` + `Page.printToPDF`:** one click and full control, but it shows a "debugging this browser" banner and a scary permission warning. Rejected.

## Develop and test

Requires Node 20+.

The PDF tools are imported from the website's code (`../src/lib`, as `@site`), so install the packages in both folders.

```bash
npm install      # in the repository root
cd extension
npm install
npm run dev      # starts WXT; opens Chrome with the extension loaded and rebuilds on change
```

Load it by hand instead (also how to test a release build):

```bash
npm run build    # output: extension/dist/chrome-mv3
```

1. Open `chrome://extensions`, switch on **Developer mode**.
2. Click **Load unpacked** and choose `extension/dist/chrome-mv3`.
3. Pin the SmartFileTools icon.

### Test each feature
1. **Popup:** click the icon, press "Open side panel". Search "merge" in the popup and press Enter (opens the website tool).
2. **Convert:** drop a PDF into the panel, pick "PDF to Word" and press Convert, then Download. Drop two PDFs to merge them, or pictures to make a PDF.
3. **AI:** select a sentence on a page → right-click → "Translate / Improve…". The panel opens with the text; press an action. Anonymous visitors have a small daily allowance (set on the server).
4. **Scan:** right-click an image → "Extract text", or press `Alt+Shift+S` and drag over some text. You can also paste a picture into the Scan tab.
5. **Screenshot button in the panel:** Chrome may not allow it until you have used the extension on that tab; the panel then says to use the shortcut or right-click.
6. **Save as PDF:** popup → "Save page as PDF".
7. **Errors:** go offline and run an AI action; drop a `.txt` file into Convert.
8. **Theme:** switch your OS between light and dark. Dropdowns and tabs work by keyboard (Tab, arrows, Enter, Esc).

## Build a store package

```bash
npm run zip      # writes extension/smartfiletools-extension.zip (also in dist/)
```

The zip is about 11 MB, mostly OCR language data. `npm run build` and `npm run zip` first copy the OCR engine and language files from `node_modules` into `public/ocr` (`scripts/copy-ocr-assets.mjs`). Icons are generated from the site logo with `npm run icons` (already committed).

## Publish to the Chrome Web Store

1. Register at https://chrome.google.com/webstore/devconsole (one-time registration fee, see the dashboard for the amount).
2. **New item** → upload `smartfiletools-extension.zip`.
3. Fill **Store listing** with the text from `store-listing/` (pick a description per language), upload five 1280×800 screenshots (`store-listing/screenshots-plan.md`) and the 128 px icon.
4. Fill **Privacy practices** with `store-listing/privacy-practices.md` and use `PERMISSIONS.md` for the justifications. The privacy policy URL is `https://www.smartfiletools.app/en/privacy`.
5. Submit for review. After approval, copy the store URL and the extension ID into the website (see the root checklist: `NEXT_PUBLIC_CHROME_STORE_URL`).

## Project layout

```
entrypoints/background.ts        context menus, shortcut, screenshot, page PDF
entrypoints/popup/               toolbar popup (open panel + tool search)
entrypoints/sidepanel/           the panel: one file per tab
entrypoints/select-area.content.ts   drag-to-select overlay (injected on demand only)
lib/                             translations (en/hy/ru), dropdown, file actions, OCR, AI client
public/_locales                  manifest name and description (en, ru)
scripts/                         OCR asset copy, icon generation, zip rename
```

## Notes
- `_locales` holds English and Russian for the manifest strings. Armenian UI strings are bundled in `lib/i18n.ts` because Chrome's `_locales` list may not include `hy` (`TODO: verify`).
- Limits shown to users: images up to 6 MB per OCR job (session storage holds 10 MB); AI limits are whatever the server enforces for anonymous visitors.
- Chrome's own pages, the Web Store and PDF viewer pages cannot be scripted; the extension shows a friendly message there.
