/** Builds a real, selectable-text PDF from translated paragraphs (embedded Noto fonts, wrapped, paginated). */
const SUPPORTED = /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Armenian}\p{Script=Georgian}\p{Script=Common}\p{Script=Inherited}]*$/u;

/** True when every character can be drawn with the bundled fonts. */
export const canDrawInPdf = (paragraphs: string[]) => paragraphs.every((p) => SUPPORTED.test(p));

interface Run {
  text: string;
  font: "base" | "hy" | "ka";
}

function runs(text: string): Run[] {
  const out: Run[] = [];
  for (const ch of text) {
    const font = /\p{Script=Armenian}/u.test(ch) ? "hy" : /\p{Script=Georgian}/u.test(ch) ? "ka" : "base";
    const last = out[out.length - 1];
    if (last && last.font === font) last.text += ch;
    else out.push({ text: ch, font });
  }
  return out;
}

export async function buildPdf(pages: string[][]): Promise<Blob> {
  const { PDFDocument, rgb } = await import("pdf-lib");
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const all = pages.flat().join("");
  const need = { base: true, hy: /\p{Script=Armenian}/u.test(all), ka: /\p{Script=Georgian}/u.test(all) };
  const files = { base: "NotoSans", hy: "NotoSansArmenian", ka: "NotoSansGeorgian" } as const;
  const fonts = {} as Record<Run["font"], Awaited<ReturnType<typeof doc.embedFont>>>;
  for (const k of ["base", "hy", "ka"] as const) {
    if (!need[k]) continue;
    const res = await fetch(`/fonts/${files[k]}.ttf`);
    if (!res.ok) throw new Error("Couldn't load the PDF font.");
    fonts[k] = await doc.embedFont(await res.arrayBuffer(), { subset: false });
  }
  fonts.hy ??= fonts.base;
  fonts.ka ??= fonts.base;

  const W = 595.28, H = 841.89, M = 56, SIZE = 11, LEAD = 16, GAP = 8;
  const maxW = W - M * 2;
  const width = (rs: Run[]) => rs.reduce((n, r) => n + fonts[r.font].widthOfTextAtSize(r.text, SIZE), 0);

  let page = doc.addPage([W, H]);
  let y = H - M;
  const newPage = () => {
    page = doc.addPage([W, H]);
    y = H - M;
  };
  const drawLine = (words: Run[][]) => {
    if (y < M) newPage();
    let x = M;
    const space = fonts.base.widthOfTextAtSize(" ", SIZE);
    words.forEach((w, i) => {
      if (i > 0) x += space;
      for (const r of w) {
        page.drawText(r.text, { x, y: y - SIZE, size: SIZE, font: fonts[r.font], color: rgb(0.1, 0.1, 0.12) });
        x += fonts[r.font].widthOfTextAtSize(r.text, SIZE);
      }
    });
    y -= LEAD;
  };

  pages.forEach((paras, pi) => {
    if (pi > 0) newPage();
    for (const p of paras) {
      let line: Run[][] = [];
      let lw = 0;
      const space = fonts.base.widthOfTextAtSize(" ", SIZE);
      for (const word of p.split(/\s+/).filter(Boolean)) {
        const rs = runs(word);
        const ww = width(rs);
        if (line.length && lw + space + ww > maxW) {
          drawLine(line);
          line = [];
          lw = 0;
        }
        line.push(rs);
        lw += (line.length > 1 ? space : 0) + ww;
      }
      if (line.length) drawLine(line);
      y -= GAP;
    }
  });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}
