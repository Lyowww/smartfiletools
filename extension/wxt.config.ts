import { fileURLToPath } from "node:url";
import { defineConfig } from "wxt";

// The site the extension talks to. It is the only host the extension may contact.
const SITE_ORIGIN = "https://www.smartfiletools.app";

export default defineConfig({
  srcDir: ".",
  // Builds go to extension/dist/chrome-mv3 (load that folder unpacked); the zip lands in extension/dist too.
  outDir: "dist",
  // "@site" is the website's own library code: the PDF tools are shared, not copied.
  alias: { "@site": fileURLToPath(new URL("../src/lib", import.meta.url)) },
  manifest: {
    name: "__MSG_extName__",
    description: "__MSG_extDescription__",
    default_locale: "en",
    minimum_chrome_version: "116",
    // See PERMISSIONS.md for why each one is needed.
    permissions: ["contextMenus", "activeTab", "storage", "scripting", "sidePanel"],
    host_permissions: [`${SITE_ORIGIN}/*`],
    action: { default_title: "__MSG_extName__", default_icon: { 16: "icon/16.png", 32: "icon/32.png", 48: "icon/48.png", 128: "icon/128.png" } },
    icons: { 16: "icon/16.png", 32: "icon/32.png", 48: "icon/48.png", 128: "icon/128.png" },
    commands: { "screenshot-ocr": { suggested_key: { default: "Alt+Shift+S" }, description: "__MSG_cmdScreenshotOcr__" } },
    // 'wasm-unsafe-eval' lets the bundled OCR engine (WebAssembly) run. No remote scripts are allowed.
    content_security_policy: { extension_pages: "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'" },
  },
});
