// DOCX → HTML that keeps what the document editor can edit: fonts, sizes, colours,
// highlight, alignment, spacing, lists, tables, images and page setup.
import type { DocxPageOpts } from "./html-tools";

export type DocxContent = { html: string; page: DocxPageOpts };

type Fmt = {
  b?: boolean; i?: boolean; u?: boolean; strike?: boolean;
  color?: string; bg?: string; size?: number; font?: string; vert?: "sup" | "sub";
};
type StyleDef = { name: string; basedOn?: string; fmt: Fmt; align?: string; outline?: number; numId?: string; ilvl?: number };
type Block =
  | { kind: "html"; html: string }
  | { kind: "li"; ordered: boolean; level: number; numId: string; html: string }
  | { kind: "quote"; html: string }
  | { kind: "code"; text: string };

const HIGHLIGHTS: Record<string, string> = {
  yellow: "#ffff00", green: "#00ff00", cyan: "#00ffff", magenta: "#ff00ff", blue: "#0000ff", red: "#ff0000",
  darkBlue: "#00008b", darkCyan: "#008b8b", darkGreen: "#006400", darkMagenta: "#8b008b", darkRed: "#8b0000",
  darkYellow: "#808000", darkGray: "#a9a9a9", lightGray: "#d3d3d3", black: "#000000", white: "#ffffff",
};
const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", bmp: "image/bmp", webp: "image/webp", svg: "image/svg+xml" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const kids = (el: Element | undefined, name?: string): Element[] =>
  el ? Array.from(el.children).filter((c) => !name || c.localName === name) : [];
const kid = (el: Element | undefined, ...path: string[]): Element | undefined =>
  path.reduce<Element | undefined>((e, n) => kids(e, n)[0], el);
const val = (el: Element | undefined, attr = "w:val") => el?.getAttribute(attr) ?? undefined;
const deep = (el: Element, name: string): Element | undefined =>
  Array.from(el.getElementsByTagName("*")).find((e) => e.localName === name);
const onOff = (el: Element | undefined): boolean | undefined =>
  el ? !["0", "false", "none", "off"].includes(val(el) ?? "") : undefined;
const hexColor = (v: string | undefined) => (v && /^[0-9a-f]{6}$/i.test(v) ? `#${v.toLowerCase()}` : undefined);

function runFmt(rPr: Element | undefined): Fmt {
  const f: Fmt = {};
  if (!rPr) return f;
  const set = <K extends keyof Fmt>(k: K, v: Fmt[K] | undefined) => {
    if (v !== undefined) f[k] = v;
  };
  set("b", onOff(kid(rPr, "b")));
  set("i", onOff(kid(rPr, "i")));
  set("u", onOff(kid(rPr, "u")));
  set("strike", onOff(kid(rPr, "strike")));
  set("color", hexColor(val(kid(rPr, "color"))));
  set("bg", HIGHLIGHTS[val(kid(rPr, "highlight")) ?? ""] ?? hexColor(val(kid(rPr, "shd"), "w:fill")));
  const sz = Number(val(kid(rPr, "sz")));
  if (sz > 0) f.size = sz / 2;
  set("font", val(kid(rPr, "rFonts"), "w:ascii") ?? val(kid(rPr, "rFonts"), "w:hAnsi"));
  const v = val(kid(rPr, "vertAlign"));
  if (v === "superscript") f.vert = "sup";
  else if (v === "subscript") f.vert = "sub";
  return f;
}

function wrapRun(text: string, f: Fmt): string {
  let out = text;
  const css = [
    f.color && `color:${f.color}`,
    f.size && `font-size:${f.size}pt`,
    f.font && `font-family:${f.font.replace(/[;"<>]/g, "")}`,
  ].filter(Boolean).join(";");
  if (css) out = `<span style="${esc(css)}">${out}</span>`;
  if (f.bg && f.bg !== "#ffffff") out = `<mark data-color="${f.bg}" style="background-color:${f.bg}">${out}</mark>`;
  if (f.vert) out = `<${f.vert}>${out}</${f.vert}>`;
  if (f.strike) out = `<s>${out}</s>`;
  if (f.u) out = `<u>${out}</u>`;
  if (f.i) out = `<em>${out}</em>`;
  if (f.b) out = `<strong>${out}</strong>`;
  return out;
}

export async function docxToHtml(data: ArrayBuffer): Promise<DocxContent> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(data);
  const xml = async (path: string): Promise<Element | undefined> => {
    const s = await zip.file(path)?.async("string");
    return s ? new DOMParser().parseFromString(s, "application/xml").documentElement : undefined;
  };
  const relsOf = async (part: string) => {
    const map = new Map<string, { target: string; external: boolean }>();
    const root = await xml(`word/_rels/${part}.rels`);
    for (const r of kids(root))
      map.set(r.getAttribute("Id") ?? "", { target: r.getAttribute("Target") ?? "", external: r.getAttribute("TargetMode") === "External" });
    return map;
  };

  const doc = await xml("word/document.xml");
  const body = kid(doc, "body");
  if (!body) throw new Error("This file isn't a readable Word document.");
  const rels = await relsOf("document.xml");

  const styles = new Map<string, StyleDef>();
  for (const s of kids(await xml("word/styles.xml"), "style")) {
    const pPr = kid(s, "pPr");
    const outline = val(kid(pPr, "outlineLvl"));
    styles.set(s.getAttribute("w:styleId") ?? "", {
      name: val(kid(s, "name")) ?? "",
      basedOn: val(kid(s, "basedOn")),
      fmt: runFmt(kid(s, "rPr")),
      align: val(kid(pPr, "jc")),
      outline: outline === undefined ? undefined : Number(outline),
      numId: val(kid(pPr, "numPr", "numId")),
      ilvl: Number(val(kid(pPr, "numPr", "ilvl")) ?? 0),
    });
  }
  /** A style and everything it is based on, base first. */
  const chain = (id: string | undefined): StyleDef[] => {
    const out: StyleDef[] = [];
    for (let cur = id, n = 0; cur && n < 10; n++) {
      const s = styles.get(cur);
      if (!s) break;
      out.unshift(s);
      cur = s.basedOn;
    }
    return out;
  };

  const numbering = await xml("word/numbering.xml");
  const abstracts = new Map(kids(numbering, "abstractNum").map((a) => [a.getAttribute("w:abstractNumId"), a]));
  const nums = new Map(kids(numbering, "num").map((n) => [n.getAttribute("w:numId"), val(kid(n, "abstractNumId"))]));
  const isOrdered = (numId: string, level: number) => {
    const a = abstracts.get(nums.get(numId) ?? "");
    const lvl = kids(a, "lvl").find((l) => l.getAttribute("w:ilvl") === String(level));
    const fmt = val(kid(lvl, "numFmt"));
    return !!fmt && fmt !== "bullet" && fmt !== "none";
  };

  const dataUrl = async (target: string): Promise<string | null> => {
    const path = target.startsWith("/") ? target.slice(1) : `word/${target}`;
    const mime = MIME[path.split(".").pop()?.toLowerCase() ?? ""];
    const file = zip.file(path);
    return mime && file ? `data:${mime};base64,${await file.async("base64")}` : null;
  };

  const notes = new Map<string, Element>();
  for (const [part, tag] of [["footnotes", "footnote"], ["endnotes", "endnote"]] as const)
    for (const n of kids(await xml(`word/${part}.xml`), tag))
      if (!n.getAttribute("w:type")) notes.set(`${tag}:${n.getAttribute("w:id")}`, n);
  const used: Element[] = [];

  async function drawing(el: Element): Promise<string> {
    const embed = val(deep(el, "blip"), "r:embed") ?? val(deep(el, "imagedata"), "r:id");
    const rel = embed ? rels.get(embed) : undefined;
    if (rel && !rel.external) {
      const src = await dataUrl(rel.target);
      if (!src) return "";
      const cx = Number(val(deep(el, "extent"), "cx"));
      const width = cx > 0 ? ` width="${Math.round(cx / 9525)}"` : "";
      const alt = val(deep(el, "docPr"), "descr");
      return `<img src="${src}"${width}${alt ? ` alt="${esc(alt)}"` : ""}>`;
    }
    // Text boxes: keep their words.
    const box = deep(el, "txbxContent");
    return box ? ` ${esc(kids(box, "p").map((p) => p.textContent ?? "").join(" "))} ` : "";
  }

  /** Inline content of a paragraph (or of a wrapper such as a hyperlink or tracked insertion). */
  async function inline(el: Element, base: Fmt): Promise<string> {
    let out = "";
    // Adjacent text with identical formatting is merged so words aren't split into many tags.
    let text = "";
    let fmt = base;
    let key = "";
    const flush = () => {
      if (text) out += wrapRun(text, fmt);
      text = "";
    };
    const add = (t: string, f: Fmt) => {
      const k = JSON.stringify(f);
      if (k !== key) flush();
      key = k;
      fmt = f;
      text += t;
    };
    const raw = (html: string) => {
      flush();
      out += html;
    };
    for (const c of kids(el)) {
      switch (c.localName) {
        case "r": {
          const rPr = kid(c, "rPr");
          const f = { ...base, ...chain(val(kid(rPr, "rStyle"))).reduce<Fmt>((a, s) => ({ ...a, ...s.fmt }), {}), ...runFmt(rPr) };
          for (const part of kids(c)) {
            const n = part.localName;
            if (n === "t") add(esc(part.textContent ?? ""), f);
            else if (n === "tab") add("    ", f);
            else if (n === "noBreakHyphen") add("‑", f);
            else if (n === "br") {
              if (part.getAttribute("w:type") === "page") raw('<hr data-page-break="true">');
              else add("<br>", f);
            } else if (n === "drawing" || n === "pict") raw(await drawing(part));
            else if (n === "AlternateContent") raw(await drawing(kid(part, "Choice") ?? part));
            else if (n === "footnoteReference" || n === "endnoteReference") {
              const note = notes.get(`${n.replace("Reference", "")}:${part.getAttribute("w:id")}`);
              if (note) raw(`<sup>${used.push(note)}</sup>`);
            }
          }
          break;
        }
        case "hyperlink": {
          const rel = rels.get(c.getAttribute("r:id") ?? "");
          const inner = await inline(c, base);
          // The link's blue underline comes from being a link, not from formatting to keep.
          const plain = () => inner.replace(/<span style="color:#0563c1">(.*?)<\/span>/g, "$1").replace(/<\/?u>/g, "");
          raw(rel?.external && /^(https?:|mailto:|tel:)/i.test(rel.target) ? `<a href="${esc(rel.target)}">${plain()}</a>` : inner);
          break;
        }
        case "ins":
        case "smartTag":
        case "fldSimple":
        case "customXml":
          raw(await inline(c, base));
          break;
        case "sdt": {
          const content = kid(c, "sdtContent");
          if (content) raw(await inline(content, base));
          break;
        }
      }
    }
    flush();
    return out;
  }

  async function paragraph(p: Element): Promise<Block[]> {
    const pPr = kid(p, "pPr");
    const styleId = val(kid(pPr, "pStyle"));
    const sc = chain(styleId);
    const names = sc.map((s) => s.name.toLowerCase()).concat((styleId ?? "").toLowerCase());
    const named = names.map((n) => n.match(/^heading ?([1-9])$/)?.[1]).find(Boolean);
    const outline = [...sc].reverse().find((s) => s.outline !== undefined)?.outline;
    const level = named ? Number(named) : names.includes("title") ? 1 : outline !== undefined && outline < 6 ? outline + 1 : 0;

    if (names.some((n) => n === "code" || n === "html preformatted"))
      return [{ kind: "code", text: Array.from(p.getElementsByTagName("*")).map((e) => (e.localName === "t" ? (e.textContent ?? "") : e.localName === "tab" ? "\t" : e.localName === "br" ? "\n" : "")).join("") }];

    // Heading looks come from the editor itself; only direct formatting is carried over for them.
    const base = level ? {} : sc.reduce<Fmt>((a, s) => ({ ...a, ...s.fmt }), {});
    const quote = names.some((n) => n === "quote" || n === "intense quote" || n === "intensequote");
    if (quote) {
      delete base.i;
      delete base.color;
    }
    let html = await inline(p, base);

    const jc = val(kid(pPr, "jc")) ?? [...sc].reverse().find((s) => s.align)?.align;
    const align = jc === "center" ? "center" : jc === "right" || jc === "end" ? "right" : jc === "both" || jc === "distribute" ? "justify" : "";
    const spacing = kid(pPr, "spacing");
    const line = Number(val(spacing, "w:line"));
    const rule = val(spacing, "w:lineRule");
    const css = [align && `text-align:${align}`, line > 0 && (!rule || rule === "auto") && line !== 240 && `line-height:${Math.round((line / 240) * 100) / 100}`].filter(Boolean).join(";");
    const attr = css ? ` style="${css}"` : "";

    const out: Block[] = [];
    if (onOff(kid(pPr, "pageBreakBefore"))) out.push({ kind: "html", html: '<hr data-page-break="true">' });
    // A page break is a block of its own in the editor.
    const parts = html.split('<hr data-page-break="true">');
    for (let i = 0; i < parts.length; i++) {
      if (i) out.push({ kind: "html", html: '<hr data-page-break="true">' });
      html = parts[i]!;
      if (parts.length > 1 && !html) continue;
      const styled = sc.find((s) => s.numId);
      const numId = val(kid(pPr, "numPr", "numId")) ?? styled?.numId;
      if (level) out.push({ kind: "html", html: `<h${level}${attr}>${html}</h${level}>` });
      else if (numId && numId !== "0") {
        // Word's "List Bullet 2" style is a second-level item even though its own list says level 0.
        const byName = Number(names.map((n) => n.match(/^list (?:bullet|number) ([2-9])$/)?.[1]).find(Boolean) ?? 1) - 1;
        const ilvl = Number(val(kid(pPr, "numPr", "ilvl")) ?? styled?.ilvl ?? 0) || byName;
        out.push({ kind: "li", ordered: isOrdered(numId, Number(val(kid(pPr, "numPr", "ilvl")) ?? styled?.ilvl ?? 0)), level: ilvl, numId, html: `<p${attr}>${html}</p>` });
      } else if (quote) out.push({ kind: "quote", html: `<p${attr}>${html}</p>` });
      else if (!html && kid(pPr, "pBdr", "bottom")) out.push({ kind: "html", html: "<hr>" });
      else out.push({ kind: "html", html: `<p${attr}>${html}</p>` });
    }
    return out;
  }

  async function table(tbl: Element): Promise<string> {
    type Cell = { html: string; col: number; span: number; rows: number; bg?: string; merged: boolean; width?: number };
    const widths = kids(kid(tbl, "tblGrid"), "gridCol").map((g) => Number(val(g, "w:w")) || 0);
    const rows: { header: boolean; cells: Cell[] }[] = [];
    const open = new Map<number, Cell>(); // vertical merges, keyed by grid column
    for (const tr of kids(tbl, "tr")) {
      const cells: Cell[] = [];
      let col = 0;
      for (const tc of kids(tr, "tc")) {
        const tcPr = kid(tc, "tcPr");
        const span = Math.max(1, Number(val(kid(tcPr, "gridSpan"))) || 1);
        const vMerge = kid(tcPr, "vMerge");
        const cell: Cell = { html: "", col, span, rows: 1, bg: hexColor(val(kid(tcPr, "shd"), "w:fill")), merged: false };
        if (vMerge && val(vMerge) !== "restart" && open.has(col)) {
          open.get(col)!.rows++;
          cell.merged = true;
        } else {
          cell.html = (await blocks(tc)) || "<p></p>";
          if (vMerge) open.set(col, cell);
          else open.delete(col);
        }
        cells.push(cell);
        col += span;
      }
      rows.push({ header: !!onOff(kid(tr, "trPr", "tblHeader")), cells });
    }
    const total = widths.reduce((a, b) => a + b, 0);
    const body = rows
      .map((r) => {
        const tag = r.header ? "th" : "td";
        return `<tr>${r.cells
          .filter((c) => !c.merged)
          .map((c) => {
            const a = [
              c.span > 1 && ` colspan="${c.span}"`,
              c.rows > 1 && ` rowspan="${c.rows}"`,
              c.bg && c.bg !== "#ffffff" && ` style="background-color:${c.bg}"`,
              // Column widths in pixels, only when the document really has uneven columns.
              total > 0 && new Set(widths).size > 1 && widths[c.col]! > 200 && c.span === 1 && ` colwidth="${Math.round(widths[c.col]! / 15)}"`,
            ].filter(Boolean).join("");
            return `<${tag}${a}>${c.html}</${tag}>`;
          })
          .join("")}</tr>`;
      })
      .join("");
    return `<table><tbody>${body}</tbody></table>`;
  }

  async function collect(parent: Element): Promise<Block[]> {
    const out: Block[] = [];
    for (const c of kids(parent)) {
      if (c.localName === "p") {
        // Word needs a paragraph after every table; an empty one there isn't content.
        const spacer = c.previousElementSibling?.localName === "tbl" && !c.textContent && !deep(c, "br") && !deep(c, "drawing");
        if (!spacer) out.push(...(await paragraph(c)));
      }
      else if (c.localName === "tbl") out.push({ kind: "html", html: await table(c) });
      else if (c.localName === "sdt") {
        const content = kid(c, "sdtContent");
        if (content) out.push(...(await collect(content)));
      } else if (c.localName === "customXml" || c.localName === "ins") out.push(...(await collect(c)));
    }
    return out;
  }

  function join(list: Block[]): string {
    let out = "";
    for (let i = 0; i < list.length; ) {
      const b = list[i]!;
      if (b.kind === "li") {
        const stack: string[] = [];
        let numId = "";
        for (; i < list.length && list[i]!.kind === "li"; i++) {
          const li = list[i] as Extract<Block, { kind: "li" }>;
          const depth = Math.min(li.level, stack.length) + 1;
          const tag = li.ordered ? "ol" : "ul";
          while (stack.length > depth) out += `</li></${stack.pop()}>`;
          if (stack.length === depth) {
            // A different list at the top level starts afresh.
            if (stack[depth - 1] !== tag || (depth === 1 && li.numId !== numId)) {
              out += `</li></${stack.pop()}><${tag}>`;
              stack.push(tag);
            } else out += "</li>";
          } else {
            out += `<${tag}>`;
            stack.push(tag);
          }
          if (depth === 1) numId = li.numId;
          out += `<li>${li.html}`;
        }
        while (stack.length) out += `</li></${stack.pop()}>`;
      } else if (b.kind === "quote") {
        let inner = "";
        for (; i < list.length && list[i]!.kind === "quote"; i++) inner += (list[i] as { html: string }).html;
        out += `<blockquote>${inner}</blockquote>`;
      } else if (b.kind === "code") {
        const lines: string[] = [];
        for (; i < list.length && list[i]!.kind === "code"; i++) lines.push((list[i] as { text: string }).text);
        out += `<pre><code>${esc(lines.join("\n"))}</code></pre>`;
      } else {
        out += b.html;
        i++;
      }
    }
    return out;
  }
  async function blocks(parent: Element): Promise<string> {
    return join(await collect(parent));
  }

  let html = await blocks(body);
  if (used.length) {
    const items: string[] = [];
    for (const n of used) items.push(`<li>${await blocks(n)}</li>`);
    html += `<hr><ol>${items.join("")}</ol>`;
  }

  const sect = kid(body, "sectPr");
  const size = kid(sect, "pgSz");
  const w = Number(val(size, "w:w"));
  const h = Number(val(size, "w:h"));
  const left = Number(val(kid(sect, "pgMar"), "w:left"));
  const page: DocxPageOpts = {};
  if (w > 0 && h > 0) {
    page.landscape = w > h;
    page.size = Math.abs(Math.min(w, h) - 12240) < 100 ? "Letter" : "A4";
  }
  if (left > 0) page.marginIn = Math.round((left / 1440) * 100) / 100;
  for (const kind of ["header", "footer"] as const) {
    const refs = kids(sect, `${kind}Reference`);
    const ref = refs.find((r) => r.getAttribute("w:type") === "default") ?? refs[0];
    const target = ref ? rels.get(ref.getAttribute("r:id") ?? "")?.target : undefined;
    const root = target ? await xml(`word/${target}`) : undefined;
    if (!root) continue;
    const all = Array.from(root.getElementsByTagName("*"));
    const text = all.filter((e) => e.localName === "t").map((e) => e.textContent ?? "").join("").trim();
    if (kind === "header") page.header = text;
    else {
      page.pageNumbers = all.some((e) => (e.localName === "instrText" && /\bPAGE\b/.test(e.textContent ?? "")) || (e.localName === "fldSimple" && /\bPAGE\b/.test(e.getAttribute("w:instr") ?? "")));
      // A lone cached page number isn't footer text.
      page.footer = /^\d*$/.test(text) ? "" : text;
    }
  }
  return { html, page };
}
