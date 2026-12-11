# Permissions: why each one is needed

Use this text for the Chrome Web Store review. The manifest is generated from `wxt.config.ts`.

| Permission | Why it is needed | Where it is used |
|---|---|---|
| `sidePanel` | Shows the extension's own tools (file conversion, AI, text scan) in Chrome's side panel. It gives no access to web pages. | `entrypoints/sidepanel/` |
| `contextMenus` | Adds the right-click items: "Extract text with SmartFileTools" (images), "Translate / Improve with SmartFileTools AI" (selected text), "Save this page as PDF" and "Screenshot area → text". | `entrypoints/background.ts` |
| `activeTab` | Gives temporary access to the tab the user is acting on, only after a click on the toolbar icon, a context-menu item or the keyboard shortcut. It lets the extension read the clicked image, take a screenshot of the visible tab and open the print dialog. It never gives standing access to any site. | screenshot area, image text, save as PDF |
| `scripting` | Runs a small function in the active tab (after the user's click): read the clicked image, show the area-selection overlay, call `window.print()`. Nothing runs on pages by itself, and there are no always-on content scripts. | `entrypoints/background.ts`, `entrypoints/select-area.content.ts` |
| `storage` | Saves the language choice (`storage.local`) and hands the image or text from the background script to the side panel (`storage.session`, cleared when the browser closes). | `lib/i18n.ts`, `lib/jobs.ts` |
| Host `https://www.smartfiletools.app/*` | The only server the extension talks to: the AI text endpoint `/api/ai`. It also removes the need to open up the site's CORS rules to other origins. | `lib/ai.ts` |

Not requested: `<all_urls>`, `tabs`, `history`, `cookies`, `webRequest`, `debugger`, `downloads`, `clipboardRead`, `offscreen`.
`navigator.clipboard.writeText` is used from a click in the side panel, which needs no permission.

## Why not other approaches

- **No `<all_urls>`:** reading an image on any website is done through `activeTab` (the user's click), so no broad host access is needed.
- **No `debugger`:** "Save as PDF" uses the browser's print dialog. The `debugger` permission shows a scary warning and is hard to justify.
- **No remote code:** the OCR engine, its worker and the Armenian, English and Russian language data are bundled in the package (`ocr/`). The content-security policy allows only `'self'` scripts and WebAssembly (`'wasm-unsafe-eval'`).
