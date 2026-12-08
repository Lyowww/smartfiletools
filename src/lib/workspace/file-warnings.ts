/**
 * What this particular file contains that the editors can't write back. A file without any of it gets no warning.
 * Each entry is a short English name, translated where it is shown.
 */
export async function fileWarnings(ext: string, data: ArrayBuffer): Promise<string[]> {
  if (!["docx", "xlsx", "pptx"].includes(ext)) return [];
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(data);
  // Folder entries don't count: some writers add empty ones (ppt/charts/ in every new deck).
  const names = Object.keys(zip.files).filter((n) => !zip.files[n]!.dir);
  const has = (re: RegExp) => names.some((n) => re.test(n));
  const read = async (re: RegExp) => (await Promise.all(names.filter((n) => re.test(n)).map((n) => zip.file(n)?.async("string") ?? ""))).join("\n");
  const found: [string, boolean][] = [];

  if (ext === "xlsx") {
    const book = await read(/^xl\/workbook\.xml$/);
    found.push(
      ["pivot tables", has(/^xl\/pivotTables\//)],
      ["macros", has(/vbaProject\.bin$/)],
      ["slicers", has(/^xl\/slicers\//)],
      ["table styles with filters (cells are kept)", has(/^xl\/tables\//)],
      ["named ranges", /<definedName (?![^>]*name="_xlnm)/.test(book)],
      ["shapes and text boxes", /<xdr:(sp|cxnSp|grpSp)[ >]/.test(await read(/^xl\/drawings\/drawing\d+\.xml$/))],
      ["sparklines", /sparklineGroup/.test(await read(/^xl\/worksheets\/[^/]+\.xml$/))],
    );
  } else if (ext === "pptx") {
    const slides = await read(/^ppt\/slides\/slide\d+\.xml$/);
    const mixed = (slides.match(/<a:p>[\s\S]*?<\/a:p>/g) ?? []).some(
      (p) => new Set([...p.matchAll(/<a:r>(<a:rPr[^>]*?(?:\/>|>[\s\S]*?<\/a:rPr>))?/g)].map((m) => (m[1] ?? "").replace(/ (lang|altLang|dirty|err)="[^"]*"/g, ""))).size > 1,
    );
    found.push(
      ["charts", has(/^ppt\/charts\//)],
      ["SmartArt", has(/^ppt\/diagrams\//)],
      ["animations and transitions", /<p:transition[ >]|<p:(anim|animEffect|animMotion|set)[ >]/.test(slides)],
      ["audio and video", has(/^ppt\/media\/.*\.(mp4|m4a|mp3|wav|avi|mov|wmv)$/i)],
      ["mixed styles inside one text box", mixed],
    );
  } else {
    const body = await read(/^word\/document\.xml$/);
    found.push(
      ["comments", has(/^word\/comments\.xml$/) && /commentReference/.test(body)],
      ["tracked changes", /<w:(ins|del) /.test(body)],
      ["text columns", /<w:cols [^>]*w:num="([2-9])"/.test(body)],
      ["text boxes and floating objects", /<wp:anchor[ >]|<w:txbxContent/.test(body)],
      ["footnotes", /footnoteReference/.test(body)],
    );
  }
  return found.filter(([, yes]) => yes).map(([name]) => name);
}
