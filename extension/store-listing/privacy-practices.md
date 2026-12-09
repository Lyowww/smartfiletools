# Chrome Web Store: "Privacy practices" tab

Every answer below is based on what the code in this folder does today. Re-check it if the code changes.

## Single purpose
Help the user get text out of images and page areas, translate or improve selected text with AI, save the current page as PDF, and open the matching free tools on smartfiletools.app.

(All features serve one theme: working with text and files from web pages using SmartFileTools.)

## Permission justifications
Paste these into the matching fields. Longer reasoning: `../PERMISSIONS.md`.

- **contextMenus:** Adds the right-click items for an image, selected text and the page.
- **activeTab:** Temporary access to the tab the user acts on (after a click, a context-menu choice or the shortcut) to read the clicked image, capture the visible area and open the print dialog.
- **scripting:** Runs a short function in the active tab only after the user's action: reads the clicked image, shows the area-selection overlay, opens the print dialog.
- **storage:** Stores the chosen interface language and passes the image or text to the result window for the current session.
- **Host permission `https://www.smartfiletools.app/*`:** Lets the extension call the site's AI text endpoint (`/api/ai`) that the user triggers with the Run button.
- **Remote code:** No. All scripts, the OCR engine and the language data are inside the package.

## Data usage (what is collected or transmitted)

| Question | Answer | Why |
|---|---|---|
| Personally identifiable information | No | No sign-in, no name, no email in the extension. |
| Health, financial, authentication information | No | Not requested. |
| Personal communications | No | Not read. |
| Location | No | Not requested. |
| Web history | No | The extension never reads history or the list of visited sites. |
| User activity (clicks, keystrokes, scrolling) | No | Only the drag rectangle of the screenshot selector is used, locally. |
| Website content | **Yes, only when the user chooses it** | Selected text (and only after the user presses Run) is sent to smartfiletools.app for AI processing. Images and screenshots are read on the device and are not transmitted. |

Declare "Website content" as the only transmitted category. Mark it as: used only to provide the feature the user requested; not sold; not used for unrelated purposes; not used for creditworthiness or lending.

## Certifications (all three checkboxes can be ticked, they are true for the current code)
- I do not sell or transfer user data to third parties outside approved use cases. (The AI provider receives the text only to produce the answer. `TODO: verify` the wording against the site's privacy policy, which names OpenRouter and the model provider as processors.)
- I do not use or transfer user data for purposes unrelated to the item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending.

## Privacy policy URL
`https://www.smartfiletools.app/en/privacy` (it has a section for the extension).

## What the server does with the text (from the site's code)
`/api/ai` checks a daily allowance using a salted one-way hash of the network address and browser, forwards the text to the AI provider, returns the answer, and logs only metadata (feature, character count, timing). The site's privacy page says the text and the answer are not stored and that usage records are deleted after 60 days (`TODO: verify` the 60-day deletion in the database job).
