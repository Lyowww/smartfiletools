# SmartFileTools Chrome extension

Manifest V3 extension for https://www.smartfiletools.app. Built with [WXT](https://wxt.dev) (a Vite-based extension toolkit) and TypeScript. It lives in its own package, so the website's `npm run build` is not affected.

## What it does

| Feature | How to use it | Where it runs |
|---|---|---|
| Extract text from an image | Right-click an image → "Extract text with SmartFileTools" | On your device (bundled Tesseract OCR: Armenian, English, Russian) |
| Screenshot area → text | Toolbar popup → "Screenshot → text", right-click page menu, or `Alt+Shift+S` | On your device |
| Translate / Improve text with AI | Select text → right-click → "Translate / Improve with SmartFileTools AI" → press Run | The text is sent to `https://www.smartfiletools.app/api/ai` only after you press Run |
| Save this page as PDF | Toolbar popup → "Save page as PDF", or right-click page menu | The browser's print window ("Save as PDF") |
| Tool search and shortcuts | Toolbar popup | Links open smartfiletools.app with `?utm_source=chrome_extension&utm_medium=popup` |

Languages: English, Armenian, Russian (switch in the popup; the default follows the browser language).

### Save as PDF: trade-offs
- **Print dialog (used here):** no extra permission, works offline, respects the page's print styles, text stays selectable. The user clicks "Save" in the print window, and some pages have poor print layouts.
- **Server-side rendering:** looks like the screen, but the page (possibly private, logged-in content) would have to be sent to a server, and the site has no such endpoint.
- **`chrome.debugger` + `Page.printToPDF`:** one click and full control, but it shows a "debugging this browser" banner and a scary permission warning. Rejected.

## Develop and test

Requires Node 20+.

```bash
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
1. **Popup:** click the icon, type "merge" in the search box (the grid filters), press Enter (opens the tool in a new tab). Change the language in the top-right selector.
2. **Image OCR:** on any page with an image containing text, right-click it → "Extract text with SmartFileTools". A small window opens, the first run takes a few seconds, and then the text appears. Try another language in the selector, press Copy and "Open in SmartFileTools".
3. **Screenshot OCR:** open any normal web page, press `Alt+Shift+S` (or popup → "Screenshot → text"), drag a rectangle over some text.
4. **AI:** select a sentence → right-click → "Translate / Improve…", pick a task, press Run. Anonymous visitors have a small daily allowance (set on the server); the number left is shown.
5. **Save as PDF:** popup → "Save page as PDF" → choose "Save as PDF" as the destination.
6. **Errors:** switch the network off (DevTools → Network → Offline) and run AI to see the offline message; open `chrome://extensions` and try a screenshot to see the "page can't be used" message.
7. **Theme:** switch your OS between light and dark; the popup and result window follow it. Everything works by keyboard (Tab, Enter, Esc in the selector).

## Build a store package

```bash
npm run zip      # writes extension/smartfiletools-extension.zip (also in dist/)
```

The zip is about 10 MB, mostly OCR language data. `npm run build` and `npm run zip` first copy the OCR engine and language files from `node_modules` into `public/ocr` (`scripts/copy-ocr-assets.mjs`). Icons are generated from the site logo with `npm run icons` (already committed).

## Publish to the Chrome Web Store

1. Register at https://chrome.google.com/webstore/devconsole (one-time registration fee, see the dashboard for the amount).
2. **New item** → upload `smartfiletools-extension.zip`.
3. Fill **Store listing** with the text from `store-listing/` (pick a description per language), upload five 1280×800 screenshots (`store-listing/screenshots-plan.md`) and the 128 px icon.
4. Fill **Privacy practices** with `store-listing/privacy-practices.md` and use `PERMISSIONS.md` for the justifications. The privacy policy URL is `https://www.smartfiletools.app/en/privacy`.
5. Submit for review. After approval, copy the store URL and the extension ID into the website (see the root checklist: `NEXT_PUBLIC_CHROME_STORE_URL`).

## Project layout

```
entrypoints/background.ts        context menus, shortcuts, screenshot, page PDF
entrypoints/popup/               toolbar popup (search + tool grid)
entrypoints/result/              window that shows OCR text and AI results
entrypoints/select-area.content.ts   drag-to-select overlay (injected on demand only)
lib/                             i18n dictionaries (en/hy/ru), OCR, AI client, errors
public/_locales                  manifest name and description (en, ru)
scripts/                         OCR asset copy, icon generation, zip rename
```

## Notes
- `_locales` holds English and Russian for the manifest strings. Armenian UI strings are bundled in `lib/i18n.ts` because Chrome's `_locales` list may not include `hy` (`TODO: verify`).
- Limits shown to users: images up to 6 MB per OCR job (session storage holds 10 MB); AI limits are whatever the server enforces for anonymous visitors.
- Chrome's own pages, the Web Store and PDF viewer pages cannot be scripted; the extension shows a friendly message there.
