/**
 * Website packaging for the visual site builder.
 *  - exportSiteZip: single-file HTML → index.html + styles.css + script.js + assets/ (zip)
 *  - importSiteZip: an uploaded site (zip with index.html, css, js, images) → one self-contained HTML string
 * Nothing here executes the site's scripts; they are only moved between files as text.
 */

const MIME_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "image/avif": "avif",
  "image/x-icon": "ico",
  "font/woff2": "woff2",
  "font/woff": "woff",
};
const EXT_MIME: Record<string, string> = Object.fromEntries(Object.entries(MIME_EXT).map(([m, e]) => [e, m]));
EXT_MIME.jpeg = "image/jpeg";

const DATA_URL = /^data:([^;,]+)(;base64)?,(.*)$/is;

function dataToBytes(url: string): { bytes: Uint8Array; mime: string } | null {
  const m = DATA_URL.exec(url);
  if (!m) return null;
  const mime = m[1]!.toLowerCase();
  const payload = m[3]!;
  try {
    if (m[2]) {
      const bin = atob(payload);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return { bytes: out, mime };
    }
    return { bytes: new TextEncoder().encode(decodeURIComponent(payload)), mime };
  } catch {
    return null;
  }
}

export function stripEditorArtifacts(doc: Document) {
  doc.querySelectorAll("[data-sft-editor]").forEach((n) => n.remove());
  doc.querySelectorAll("[data-sft-sel],[data-sft-hover],[data-sft-drop],[contenteditable]").forEach((n) => {
    n.removeAttribute("data-sft-sel");
    n.removeAttribute("data-sft-hover");
    n.removeAttribute("data-sft-drop");
    n.removeAttribute("contenteditable");
    n.removeAttribute("spellcheck");
  });
}

export function serializeDoc(doc: Document): string {
  return "<!doctype html>\n" + doc.documentElement.outerHTML + "\n";
}

export async function exportSiteZip(html: string): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const doc = new DOMParser().parseFromString(html, "text/html");
  stripEditorArtifacts(doc);
  const zip = new JSZip();
  let assetN = 0;
  const addAsset = (url: string): string | null => {
    const d = dataToBytes(url);
    if (!d) return null;
    const ext = MIME_EXT[d.mime];
    if (!ext) return null;
    const file = `assets/file-${++assetN}.${ext}`;
    zip.file(file, d.bytes);
    return file;
  };
  const rewriteUrls = (css: string) =>
    css.replace(/url\(\s*(["']?)(data:[^)"']+)\1\s*\)/gi, (all, q: string, u: string) => {
      const f = addAsset(u);
      return f ? `url(${q}${f}${q})` : all;
    });

  // 1. <style> blocks → styles.css
  let css = "";
  doc.querySelectorAll("style").forEach((s) => {
    const text = (s.textContent ?? "").trim();
    const media = s.getAttribute("media");
    css += (media ? `@media ${media}{\n${text}\n}` : text) + "\n\n";
    s.remove();
  });

  // 2. inline styles → generated classes
  const classFor = new Map<string, string>();
  let n = 0;
  doc.body.querySelectorAll<HTMLElement>("[style]").forEach((el) => {
    const raw = (el.getAttribute("style") ?? "").trim();
    if (!raw) return el.removeAttribute("style");
    let cls = classFor.get(raw);
    if (!cls) {
      cls = `sft-${++n}`;
      classFor.set(raw, cls);
    }
    el.classList.add(cls);
    el.removeAttribute("style");
  });
  if (classFor.size) {
    css += "/* Styles from the visual editor */\n";
    // :not(#_) keeps these above the page's own selectors, as the inline styles they replace were.
    for (const [style, cls] of classFor) css += `.${cls}:not(#_){${style.replace(/;?\s*$/, ";")}}\n`;
  }
  css = rewriteUrls(css);

  // 3. inline scripts → script.js
  let js = "";
  doc.querySelectorAll("script:not([src])").forEach((s) => {
    // Data blocks (JSON-LD, templates) and modules stay where they are.
    const type = (s.getAttribute("type") ?? "").trim().toLowerCase();
    if (type && type !== "text/javascript" && type !== "application/javascript") return;
    js += (s.textContent ?? "").trim() + "\n\n";
    s.remove();
  });

  // 4. embedded images → files
  doc.querySelectorAll("img[src^='data:'],source[src^='data:']").forEach((img) => {
    const f = addAsset(img.getAttribute("src") ?? "");
    if (f) img.setAttribute("src", f);
  });
  doc.querySelectorAll("link[rel~='icon'][href^='data:']").forEach((l) => {
    const f = addAsset(l.getAttribute("href") ?? "");
    if (f) l.setAttribute("href", f);
  });

  if (css.trim()) {
    const link = doc.createElement("link");
    link.setAttribute("rel", "stylesheet");
    link.setAttribute("href", "styles.css");
    doc.head.appendChild(link);
    zip.file("styles.css", css.trim() + "\n");
  }
  if (js.trim()) {
    const sc = doc.createElement("script");
    sc.setAttribute("src", "script.js");
    sc.setAttribute("defer", "");
    doc.body.appendChild(sc);
    zip.file("script.js", js.trim() + "\n");
  }
  zip.file("index.html", serializeDoc(doc));
  return zip.generateAsync({ type: "blob", compression: "DEFLATE" });
}

function resolve(base: string, rel: string): string {
  if (/^(https?:|data:|\/\/|#|mailto:|tel:)/i.test(rel)) return "";
  const clean = rel.split(/[?#]/)[0]!;
  const parts = (clean.startsWith("/") ? clean.slice(1) : base + clean).split("/");
  const out: string[] = [];
  for (const p of parts) {
    if (p === "..") out.pop();
    else if (p !== "." && p !== "") out.push(p);
  }
  return out.join("/");
}

export async function importSiteZip(data: ArrayBuffer): Promise<string> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(data);
  const names = Object.keys(zip.files).filter((n) => !zip.files[n]!.dir && !n.startsWith("__MACOSX/"));
  const htmls = names.filter((n) => /\.html?$/i.test(n)).sort((a, b) => a.split("/").length - b.split("/").length || (/(^|\/)index\.html?$/i.test(a) ? -1 : 1));
  const entry = htmls.find((n) => /(^|\/)index\.html?$/i.test(n)) ?? htmls[0];
  if (!entry) throw new Error("No HTML page was found in this ZIP.");
  const base = entry.includes("/") ? entry.slice(0, entry.lastIndexOf("/") + 1) : "";
  const doc = new DOMParser().parseFromString(await zip.file(entry)!.async("string"), "text/html");
  let budget = 25 * 1024 * 1024;

  const toData = async (path: string): Promise<string | null> => {
    const f = zip.file(path);
    if (!f) return null;
    const ext = path.split(".").pop()?.toLowerCase() ?? "";
    const mime = EXT_MIME[ext];
    if (!mime) return null;
    const b64 = await f.async("base64");
    if (b64.length > budget) return null;
    budget -= b64.length;
    return `data:${mime};base64,${b64}`;
  };
  const inlineCssUrls = async (css: string, cssBase: string) => {
    const re = /url\(\s*(["']?)([^)"']+)\1\s*\)/gi;
    const found = [...css.matchAll(re)];
    for (const m of found) {
      const p = resolve(cssBase, m[2]!);
      if (!p) continue;
      const d = await toData(p);
      if (d) css = css.replace(m[0], `url(${d})`);
    }
    return css;
  };

  for (const link of Array.from(doc.querySelectorAll("link[rel~='stylesheet'][href]"))) {
    const p = resolve(base, link.getAttribute("href") ?? "");
    const f = p ? zip.file(p) : null;
    if (!f) continue;
    const style = doc.createElement("style");
    style.textContent = await inlineCssUrls(await f.async("string"), p.includes("/") ? p.slice(0, p.lastIndexOf("/") + 1) : "");
    link.replaceWith(style);
  }
  for (const sc of Array.from(doc.querySelectorAll("script[src]"))) {
    const p = resolve(base, sc.getAttribute("src") ?? "");
    const f = p ? zip.file(p) : null;
    if (!f) continue;
    const inline = doc.createElement("script");
    const type = sc.getAttribute("type");
    if (type) inline.setAttribute("type", type);
    inline.textContent = (await f.async("string")).replace(/<\/(script)/gi, "<\\/$1");
    // Inline scripts can't be deferred, so a deferred one moves to the end of the page instead.
    if (sc.hasAttribute("defer") && type !== "module") {
      sc.remove();
      doc.body.appendChild(inline);
    } else sc.replaceWith(inline);
  }
  for (const img of Array.from(doc.querySelectorAll("img[src],source[src],link[rel~='icon'][href]"))) {
    const attr = img.tagName === "LINK" ? "href" : "src";
    const p = resolve(base, img.getAttribute(attr) ?? "");
    if (!p) continue;
    const d = await toData(p);
    if (d) img.setAttribute(attr, d);
  }
  for (const el of Array.from(doc.querySelectorAll<HTMLElement>("[style*='url(']"))) {
    el.setAttribute("style", await inlineCssUrls(el.getAttribute("style") ?? "", base));
  }
  for (const st of Array.from(doc.querySelectorAll("style"))) st.textContent = await inlineCssUrls(st.textContent ?? "", base);
  return serializeDoc(doc);
}
