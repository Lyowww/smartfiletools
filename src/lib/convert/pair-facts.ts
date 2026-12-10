/**
 * Which statements about a conversion are true for a given pair. This mirrors what browser.ts really does:
 * when a converter changes, update the matching rules here and the wording in src/content/pairs.
 */
import type { Format } from "./registry";

export type FactId =
  // document sources
  | "srcDocx" | "srcMdImages" | "srcHtml" | "srcTxt" | "srcRtf" | "srcPptx"
  // documents and slides as output
  | "pdfRich" | "pdfPlain" | "pdfFonts" | "pdfLinks" | "pdfLinkedImages" | "pdfScript"
  | "slidesDrawn" | "slidesAsPicture" | "slidesNoNotes"
  | "pageImages" | "textBecomesPixels" | "pngSharp" | "jpgSoft"
  | "styleKept" | "docxRich" | "docxPlain" | "docxNoStyles" | "docxPage"
  | "outlineSlides" | "outlineLayout"
  | "htmlRich" | "htmlPlain" | "htmlStylesheet"
  | "mdRich" | "mdPlain" | "mdSlides" | "mdStyle" | "mdBase64" | "mdEscape"
  | "textContent" | "textNoFormat" | "rtfContent"
  | "deckText" | "deckTextOnly"
  // tables
  | "readCsv" | "readTsv" | "readJson" | "jsonNested" | "readXlsx" | "xlsxLost" | "sheetsFiles" | "sheetsSections"
  | "toCsv" | "toTsv" | "valuesOnly" | "toJson" | "jsonStrings" | "toXlsx" | "xlsxPlain"
  | "toHtmlTable" | "htmlTablePlain" | "toMdTable" | "mdTableLimits" | "toTextTable" | "textColumns"
  | "toDocxTable" | "docxWide" | "toPdfTable" | "pdfNotSheet" | "toPptxRows" | "pptxNoTable"
  // pictures
  | "fromJpg" | "jpgRotate" | "fromWebp" | "fromGif" | "fromBmp" | "fromAvif" | "fromSvg"
  | "outPng" | "pngBig" | "outJpg" | "jpgLossy" | "outWebp" | "webpEncoder" | "outBmp" | "bmpBig"
  | "alphaKept" | "alphaWhite" | "metadataGone"
  | "outSvg" | "svgNotTraced" | "outImgPdf" | "imgPdfOriginal" | "noOcr" | "outImgDocx" | "imgDocxScaled" | "outImgPptx" | "outImgHtml" | "base64Size"
  // PDF sources
  | "pdfPagesImages" | "pdfPlainText" | "pdfNoLayout" | "pdfStructure" | "pdfPageBreaks" | "pdfNoImages" | "pdfNoFonts" | "pdfScanned" | "pdfScanPictures" | "pdfSlides" | "pdfSlidesPicture";

export type FaqId =
  // about the result
  | "textPdf" | "slidesPdf" | "pageImages" | "editDocx" | "htmlSingle" | "mdTables" | "txtTables" | "rtfStyling" | "deckSplit"
  | "csvLetters" | "tsvPaste" | "jsonTypes" | "xlsxNumbers" | "tableHtml" | "tableMd" | "tableTxt" | "tableDocx" | "tablePdf" | "tablePptx" | "tableRtf"
  | "toPng" | "toJpg" | "toWebp" | "toBmp" | "toSvg" | "imgPdf" | "imgDocx" | "imgPptx" | "imgHtml"
  | "pdfPages" | "pdfScan" | "pdfHtmlLook" | "pdfPptxEdit"
  // about the source file
  | "fromDocx" | "fromMd" | "fromHtml" | "fromTxt" | "fromRtf" | "fromPptx" | "fromCsv" | "fromTsv" | "fromJsonStrict" | "fromJsonLoose" | "fromXlsxFiles" | "fromXlsxSections"
  | "fromJpg" | "alphaWhite" | "alphaKept" | "fromWebp" | "fromGif" | "fromBmp" | "fromAvif" | "fromSvg" | "pdfSize";

export interface PairFacts {
  kept: FactId[];
  lost: FactId[];
  /** One question about the result, then one about the source file. */
  faq: [FaqId, FaqId];
}

type Lists = { kept: FactId[]; lost: FactId[] };

const IMAGE_SOURCES: Format[] = ["jpg", "png", "webp", "gif", "bmp", "avif", "svg"];
const TABLE_SOURCES: Format[] = ["csv", "tsv", "json", "xlsx"];

export function pairFacts(from: Format, to: Format): PairFacts {
  if (from === "pdf") return fromPdf(to);
  if (IMAGE_SOURCES.includes(from)) return fromImage(from, to);
  if (TABLE_SOURCES.includes(from)) return fromTable(from, to);
  return fromDocument(from, to);
}

function fromDocument(from: Format, to: Format): PairFacts {
  const kept: FactId[] = [];
  const lost: FactId[] = [];
  const add = (l: Partial<Lists>) => {
    kept.push(...(l.kept ?? []));
    lost.push(...(l.lost ?? []));
  };
  const slides = from === "pptx";
  const plain = from === "txt" || from === "rtf";
  const styled = from === "docx" || from === "html";
  let result: FaqId = "textPdf";

  switch (to) {
    case "pdf":
      if (slides) add({ kept: ["slidesDrawn"], lost: ["slidesAsPicture", "slidesNoNotes"] });
      else if (plain) add({ kept: ["pdfPlain"], lost: ["pdfFonts", "pdfScript"] });
      else add({ kept: ["pdfRich", ...(styled ? ["styleKept" as const] : [])], lost: ["pdfFonts", "pdfLinks", ...(from === "docx" ? [] : ["pdfLinkedImages" as const]), "pdfScript"] });
      result = slides ? "slidesPdf" : "textPdf";
      break;
    case "png":
    case "jpg":
      add({ kept: [slides ? "slidesDrawn" : "pageImages", ...(to === "png" ? ["pngSharp" as const] : [])], lost: ["textBecomesPixels", ...(slides ? ["slidesNoNotes" as const] : []), ...(to === "jpg" ? ["jpgSoft" as const] : [])] });
      if (from === "md") add({ lost: ["srcMdImages"] });
      result = "pageImages";
      break;
    case "docx":
      if (slides) add({ kept: ["outlineSlides"], lost: ["outlineLayout"] });
      else if (plain) add({ kept: ["docxPlain"], lost: ["docxNoStyles"] });
      else add({ kept: ["docxRich", ...(styled ? ["styleKept" as const] : [])], lost: ["docxPage", ...(from === "md" ? ["srcMdImages" as const] : [])] });
      result = "editDocx";
      break;
    case "html":
      if (slides) add({ kept: ["outlineSlides"], lost: ["outlineLayout"] });
      else if (plain) add({ kept: ["htmlPlain"], lost: ["htmlStylesheet"] });
      else add({ kept: ["htmlRich", ...(styled ? ["styleKept" as const] : [])], lost: ["htmlStylesheet"] });
      result = "htmlSingle";
      break;
    case "md":
      if (slides) add({ kept: ["mdSlides"], lost: ["outlineLayout", "mdBase64"] });
      else if (plain) add({ kept: ["mdPlain"], lost: ["mdEscape"] });
      else add({ kept: ["mdRich"], lost: ["mdStyle", ...(from === "docx" ? ["mdBase64" as const] : [])] });
      result = "mdTables";
      break;
    case "txt":
    case "rtf":
      add({ kept: [to === "txt" ? "textContent" : "rtfContent"], lost: ["textNoFormat"] });
      result = to === "txt" ? "txtTables" : "rtfStyling";
      break;
    default:
      add({ kept: ["deckText"], lost: ["deckTextOnly"] });
      result = "deckSplit";
  }

  const source: Partial<Record<Format, FaqId>> = { docx: "fromDocx", md: "fromMd", html: "fromHtml", txt: "fromTxt", rtf: "fromRtf", pptx: "fromPptx" };
  if (from === "docx") lost.unshift("srcDocx");
  if (from === "html") lost.unshift("srcHtml");
  if (from === "rtf") lost.unshift("srcRtf");
  if (from === "pptx") lost.push("srcPptx");
  if (from === "txt") kept.push("srcTxt");
  return { kept, lost, faq: [result, source[from]!] };
}

function fromTable(from: Format, to: Format): PairFacts {
  const out: Record<string, Lists & { faq: FaqId }> = {
    csv: { kept: ["toCsv"], lost: ["valuesOnly"], faq: "csvLetters" },
    tsv: { kept: ["toTsv"], lost: ["valuesOnly"], faq: "tsvPaste" },
    json: { kept: ["toJson"], lost: ["jsonStrings"], faq: "jsonTypes" },
    xlsx: { kept: ["toXlsx"], lost: ["xlsxPlain"], faq: "xlsxNumbers" },
    html: { kept: ["toHtmlTable"], lost: ["htmlTablePlain"], faq: "tableHtml" },
    md: { kept: ["toMdTable"], lost: ["mdTableLimits"], faq: "tableMd" },
    txt: { kept: ["toTextTable"], lost: ["textColumns"], faq: "tableTxt" },
    rtf: { kept: ["toTextTable"], lost: ["textColumns"], faq: "tableRtf" },
    docx: { kept: ["toDocxTable"], lost: ["docxWide"], faq: "tableDocx" },
    pdf: { kept: ["toPdfTable"], lost: ["pdfNotSheet", "pdfScript"], faq: "tablePdf" },
    pptx: { kept: ["toPptxRows"], lost: ["pptxNoTable"], faq: "tablePptx" },
  };
  const target = out[to]!;
  const perSheet = to === "csv" || to === "tsv" || to === "json";
  const strict = perSheet || to === "xlsx";
  const read: Partial<Record<Format, FactId>> = { csv: "readCsv", tsv: "readTsv", json: "readJson", xlsx: "readXlsx" };
  const kept: FactId[] = [read[from]!, ...target.kept];
  const lost: FactId[] = [...target.lost];
  if (from === "json") lost.unshift("jsonNested");
  if (from === "xlsx") {
    kept.push(perSheet ? "sheetsFiles" : "sheetsSections");
    lost.unshift("xlsxLost");
  }
  const source: FaqId =
    from === "csv" ? "fromCsv" : from === "tsv" ? "fromTsv" : from === "json" ? (strict ? "fromJsonStrict" : "fromJsonLoose") : perSheet ? "fromXlsxFiles" : "fromXlsxSections";
  return { kept, lost, faq: [target.faq, source] };
}

function fromImage(from: Format, to: Format): PairFacts {
  const kept: FactId[] = [];
  const lost: FactId[] = [];
  const alpha = from !== "jpg" && from !== "bmp";
  const photo = from === "jpg" || from === "webp" || from === "avif";
  let result: FaqId;

  switch (to) {
    case "png":
      kept.push("outPng");
      lost.push("pngBig");
      result = "toPng";
      break;
    case "jpg":
      kept.push("outJpg");
      lost.push("jpgLossy");
      result = "toJpg";
      break;
    case "webp":
      kept.push("outWebp");
      lost.push("webpEncoder");
      result = "toWebp";
      break;
    case "bmp":
      kept.push("outBmp");
      lost.push("bmpBig");
      result = "toBmp";
      break;
    case "svg":
      kept.push("outSvg");
      lost.push("svgNotTraced");
      result = "toSvg";
      break;
    case "pdf":
      kept.push("outImgPdf");
      if (from === "jpg" || from === "png") kept.push("imgPdfOriginal");
      lost.push("noOcr");
      result = "imgPdf";
      break;
    case "docx":
      kept.push("outImgDocx");
      lost.push("imgDocxScaled", "noOcr");
      result = "imgDocx";
      break;
    case "pptx":
      kept.push("outImgPptx");
      lost.push("noOcr");
      result = "imgPptx";
      break;
    default:
      kept.push("outImgHtml");
      lost.push("base64Size");
      result = "imgHtml";
  }

  const raster = to === "png" || to === "jpg" || to === "webp" || to === "bmp";
  const opaque = to === "jpg" || to === "bmp";
  if (alpha) (opaque ? lost : kept).push(opaque ? "alphaWhite" : "alphaKept");
  if (raster && photo) lost.push("metadataGone");
  if (from === "jpg") {
    lost.unshift("fromJpg");
    // A JPG goes into a PDF byte for byte, so the rotation step never runs there.
    if (to !== "pdf") kept.push("jpgRotate");
  }
  if (from === "webp") lost.unshift("fromWebp");
  if (from === "gif") lost.unshift("fromGif");
  if (from === "avif") lost.unshift("fromAvif");
  if (from === "svg") lost.unshift("fromSvg");
  if (from === "bmp") kept.push("fromBmp");

  const source: FaqId =
    from === "png" ? (opaque ? "alphaWhite" : "alphaKept")
    : from === "jpg" ? "fromJpg" : from === "webp" ? "fromWebp" : from === "gif" ? "fromGif" : from === "bmp" ? "fromBmp" : from === "avif" ? "fromAvif" : "fromSvg";
  return { kept, lost, faq: [result, source] };
}

function fromPdf(to: Format): PairFacts {
  const make = (kept: FactId[], lost: FactId[], faq: FaqId): PairFacts => ({ kept, lost, faq: [faq, "pdfSize"] });
  switch (to) {
    case "png":
      return make(["pdfPagesImages", "pngSharp"], ["textBecomesPixels", "pngBig"], "pdfPages");
    case "jpg":
      return make(["pdfPagesImages", "outJpg"], ["textBecomesPixels", "jpgSoft"], "pdfPages");
    case "webp":
      return make(["pdfPagesImages", "outWebp"], ["textBecomesPixels", "webpEncoder"], "pdfPages");
    case "bmp":
      return make(["pdfPagesImages", "outBmp"], ["textBecomesPixels", "bmpBig"], "pdfPages");
    case "txt":
      return make(["pdfPlainText"], ["pdfNoLayout", "pdfScanned"], "pdfScan");
    case "rtf":
      return make(["pdfPlainText", "rtfContent"], ["pdfNoLayout", "pdfScanned"], "pdfScan");
    case "md":
      return make(["pdfStructure", "mdRich"], ["pdfNoImages", "pdfNoFonts", "pdfScanned"], "pdfScan");
    case "docx":
      return make(["pdfStructure", "pdfPageBreaks"], ["pdfNoImages", "pdfNoFonts", "pdfScanned"], "pdfScan");
    case "html":
      return make(["pdfStructure", "pdfScanPictures"], ["pdfNoImages", "pdfNoFonts"], "pdfHtmlLook");
    default:
      return make(["pdfSlides"], ["pdfSlidesPicture"], "pdfPptxEdit");
  }
}
