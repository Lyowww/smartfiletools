/**
 * Tool registry — single source for navigation, landing cards, sitemap, metadata and SEO copy.
 * Every entry must point to a page with a working tool (or be flagged off).
 */
export type ToolCategory = "pdf" | "ocr" | "convert" | "write" | "study" | "office";

export type PdfToolId =
  | "merge"
  | "split"
  | "compress"
  | "rotate"
  | "reorder"
  | "watermark"
  | "extract"
  | "images-to-pdf"
  | "pdf-to-images"
  | "pdf-to-text"
  | "metadata";

export type IconName =
  | "merge" | "split" | "compress" | "rotate" | "reorder" | "watermark" | "extract" | "image" | "images" | "text"
  | "info" | "scan" | "convert" | "cv" | "sparkles" | "summary" | "exam" | "office" | "pdf" | "translate";

export interface ToolEntry {
  id: string;
  href: string;
  category: ToolCategory;
  icon: IconName;
  name: string;
  short: string;
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  steps: string[];
  faqs: { q: string; a: string }[];
  badge?: "beta" | "pro" | "new";
  flag?: "office" | "examAi";
  /** Pages listed in the sitemap. */
  indexable: boolean;
}

const OCR_PRIVACY_FAQ = {
  q: "Is my image uploaded?",
  a: "In “Accurate (AI)” mode the image is sent to our AI provider to be read, and we don't keep it. In “On this device” mode nothing is uploaded.",
};

const PRIVACY_FAQ = {
  q: "Are my files uploaded to a server?",
  a: "No. This tool runs entirely in your browser using open-source libraries. Your file is never sent to SmartFileTools servers.",
};

export const PDF_TOOLS: (ToolEntry & { pdfTool: PdfToolId })[] = [
  {
    id: "pdf-merge", pdfTool: "merge", href: "/pdf/merge", category: "pdf", icon: "merge", indexable: true,
    name: "Merge PDF", short: "Combine several PDFs into one, in the order you choose.",
    metaTitle: "Merge PDF files online: free, private, no upload",
    metaDescription: "Combine multiple PDF files into one document in your browser. Reorder files before merging. No sign-up, no upload.",
    intro: [
      "Merging is useful when you need to submit one file, an application with its attachments, a scanned contract with its annex, or lecture notes from several weeks.",
      "Pages are copied exactly as they are, including text, images, links and form appearance. Nothing is re-compressed, so quality stays the same.",
    ],
    steps: ["Add two or more PDF files.", "Drag or use the arrows to set their order.", "Press Merge and download the combined PDF."],
    faqs: [PRIVACY_FAQ, { q: "Can I merge password-protected PDFs?", a: "Not yet. Remove the password in your PDF reader first, then merge." }],
  },
  {
    id: "pdf-split", pdfTool: "split", href: "/pdf/split", category: "pdf", icon: "split", indexable: true,
    name: "Split PDF", short: "Split by page ranges or into equal parts.",
    metaTitle: "Split PDF by pages or ranges: free online tool",
    metaDescription: "Split a PDF into separate files by page ranges (e.g. 1-3, 7) or every N pages. Works offline in your browser.",
    intro: [
      "Split a long PDF into smaller files: one per chapter, one per invoice, or a fixed number of pages each.",
      "Use ranges like 1-3, 4-6, 9- (from page 9 to the end). Each range becomes its own PDF.",
    ],
    steps: ["Choose a PDF.", "Pick ‘By ranges’ or ‘Every N pages’.", "Download each part."],
    faqs: [PRIVACY_FAQ, { q: "What does a range like 8- mean?", a: "From page 8 to the last page. Likewise -3 means pages 1 to 3." }],
  },
  {
    id: "pdf-compress", pdfTool: "compress", href: "/pdf/compress", category: "pdf", icon: "compress", indexable: true,
    name: "Optimize PDF", short: "Lossless clean-up that can reduce file size.",
    metaTitle: "Optimize and reduce PDF size: lossless, in your browser",
    metaDescription: "Rebuild a PDF's internal structure to reduce size without touching quality. Shows the real before/after size.",
    intro: [
      "This tool rebuilds the PDF's internal structure (compressed object streams) and can remove metadata. It is lossless: text and images keep their quality.",
      "Savings depend on how the PDF was produced. Files exported by older software often shrink noticeably; files that are mostly photos may not shrink at all. We show the exact result and keep your original if nothing was gained.",
    ],
    steps: ["Choose a PDF.", "Optionally remove metadata.", "Compare sizes and download."],
    faqs: [PRIVACY_FAQ, { q: "Why didn't my file get smaller?", a: "Large PDFs are usually large because of high-resolution images. Lossless optimisation can't shrink those; image downsampling is on our roadmap." }],
  },
  {
    id: "pdf-rotate", pdfTool: "rotate", href: "/pdf/rotate", category: "pdf", icon: "rotate", indexable: true,
    name: "Rotate PDF", short: "Rotate all or selected pages by 90°, 180° or 270°.",
    metaTitle: "Rotate PDF pages online: free and private",
    metaDescription: "Rotate every page or only selected pages of a PDF and save the result permanently.",
    intro: ["Fix sideways scans or landscape pages. Rotation is saved into the file, so it looks right in every viewer."],
    steps: ["Choose a PDF.", "Pick the angle and which pages to rotate.", "Download the rotated PDF."],
    faqs: [PRIVACY_FAQ],
  },
  {
    id: "pdf-reorder", pdfTool: "reorder", href: "/pdf/reorder", category: "pdf", icon: "reorder", indexable: true,
    name: "Reorder pages", short: "Rearrange pages with visual thumbnails.",
    metaTitle: "Reorder PDF pages: rearrange visually, free",
    metaDescription: "See page thumbnails and move pages up or down to rearrange a PDF. No upload required.",
    intro: ["Scanned pages out of order? Rearrange them using thumbnails and save a new PDF."],
    steps: ["Choose a PDF.", "Drag pages into place. Select several to move them together.", "Save the new order."],
    faqs: [PRIVACY_FAQ],
  },
  {
    id: "pdf-watermark", pdfTool: "watermark", href: "/pdf/watermark", category: "pdf", icon: "watermark", indexable: true,
    name: "Watermark PDF", short: "Stamp text like DRAFT or CONFIDENTIAL on every page.",
    metaTitle: "Add a text watermark to PDF: free online",
    metaDescription: "Add a diagonal or horizontal text watermark with adjustable opacity to every page of a PDF.",
    intro: ["Mark documents as drafts or confidential before sharing. Opacity and size are adjustable.", "The built-in font supports Latin characters; Armenian and Cyrillic watermarks are planned."],
    steps: ["Choose a PDF.", "Type the watermark text and adjust opacity.", "Download the watermarked PDF."],
    faqs: [PRIVACY_FAQ],
  },
  {
    id: "pdf-extract", pdfTool: "extract", href: "/pdf/extract", category: "pdf", icon: "extract", indexable: true,
    name: "Extract pages", short: "Save selected pages as a new PDF.",
    metaTitle: "Extract pages from PDF: free online tool",
    metaDescription: "Select pages by number or range and save them as a new PDF. Free and private, it runs in your browser with no upload.",
    intro: ["Pull out just the pages you need: a signature page, one chapter, or the first page of each form."],
    steps: ["Choose a PDF.", "Enter pages, e.g. 1, 3-5.", "Download the new PDF."],
    faqs: [PRIVACY_FAQ],
  },
  {
    id: "pdf-images-to-pdf", pdfTool: "images-to-pdf", href: "/pdf/images-to-pdf", category: "pdf", icon: "images", indexable: true,
    name: "Images to PDF", short: "Turn JPG, PNG or WEBP photos into one PDF.",
    metaTitle: "JPG/PNG to PDF: convert images to PDF free",
    metaDescription: "Combine photos and scans (JPG, PNG, WEBP) into a single PDF with A4, Letter or fit-to-image pages.",
    intro: ["Great for phone photos of documents: add the pictures, set the order and get one tidy PDF."],
    steps: ["Add images.", "Choose page size and order.", "Create the PDF."],
    faqs: [PRIVACY_FAQ, { q: "Does it read the text in my photos?", a: "No. This creates an image PDF. To get editable text, use Image to Text (OCR)." }],
  },
  {
    id: "pdf-to-images", pdfTool: "pdf-to-images", href: "/pdf/pdf-to-images", category: "pdf", icon: "image", indexable: true,
    name: "PDF to images", short: "Export each page as PNG or JPG.",
    metaTitle: "PDF to JPG or PNG: export pages as images",
    metaDescription: "Render each PDF page as a high-resolution PNG or JPG image in your browser.",
    intro: ["Export pages as images for slides, social posts or messaging apps that don't preview PDFs."],
    steps: ["Choose a PDF.", "Pick PNG or JPG and resolution.", "Download the images."],
    faqs: [PRIVACY_FAQ],
  },
  {
    id: "pdf-to-text", pdfTool: "pdf-to-text", href: "/pdf/pdf-to-text", category: "pdf", icon: "text", indexable: true,
    name: "PDF to text", short: "Copy the selectable text out of a PDF.",
    metaTitle: "Extract text from PDF: copy PDF text free",
    metaDescription: "Extract the selectable text layer of a PDF page by page. Detects scanned PDFs that need OCR.",
    intro: [
      "Digital PDFs contain a text layer that can be extracted exactly. Scanned PDFs are only pictures of text. For those, use OCR.",
      "We tell you which one you have, so you never get an empty result without an explanation.",
    ],
    steps: ["Choose a PDF.", "Review the extracted text per page.", "Copy or download as .txt."],
    faqs: [PRIVACY_FAQ],
  },
  {
    id: "pdf-metadata", pdfTool: "metadata", href: "/pdf/metadata", category: "pdf", icon: "info", indexable: true,
    name: "PDF metadata", short: "View and edit title, author, subject and keywords.",
    metaTitle: "Edit PDF metadata: title, author, keywords",
    metaDescription: "Inspect and change PDF document properties such as title, author, subject and keywords.",
    intro: ["Document properties show up in search results, browser tabs and file managers. Set them correctly before publishing."],
    steps: ["Choose a PDF.", "Edit the fields.", "Save a new copy."],
    faqs: [PRIVACY_FAQ],
  },
];

export const OTHER_TOOLS: ToolEntry[] = [
  {
    id: "image-to-text", href: "/image-to-text", category: "ocr", icon: "scan", indexable: true,
    name: "Image to Text (OCR)", short: "Extract editable text from photos and scans.",
    metaTitle: "Image to text OCR: English, Russian, Armenian",
    metaDescription: "Extract text, formulas and symbols from photos, screenshots and scans with AI, or privately in your browser. English, Russian and Armenian.",
    intro: [
      "Optical character recognition (OCR) reads the letters in an image and turns them into editable text. “Accurate (AI)” also reads integrals, fractions, symbols, tables and handwriting. “On this device” uses Tesseract and uploads nothing.",
      "On your device, choose the languages in the image and you'll see a confidence score. In both modes you can edit the result before copying it.",
    ],
    steps: ["Choose AI or on-device reading.", "Upload or take a photo.", "Review, edit and copy the text."],
    faqs: [
      OCR_PRIVACY_FAQ,
      { q: "How accurate is it?", a: "Clear printed text usually recognises well. Handwriting, low light, blur and decorative fonts reduce accuracy. Always review the result." },
      { q: "Can it read a scanned PDF?", a: "Yes. Choose a PDF and each page is rendered to an image and read." },
    ],
  },
  {
    id: "armenian-ocr", href: "/armenian-ocr", category: "ocr", icon: "scan", badge: "beta", indexable: true,
    name: "Armenian OCR", short: "Recognise Armenian text in images · Հայերեն տեքստի ճանաչում.",
    metaTitle: "Armenian OCR: Հայերեն տեքստը նկարից (free, beta)",
    metaDescription: "Free Armenian text recognition from photos and scans, with AI or in your browser. Mixed Armenian–English and Armenian–Russian documents supported.",
    intro: [
      "Armenian OCR reads with AI for the best accuracy, or on your device with the open Tesseract model for the Armenian script (hye). It reads clear printed Eastern Armenian text well and supports documents that mix Armenian with English or Russian.",
      "The on-device model is labelled beta because accuracy drops on small print, old typefaces and photos taken at an angle. Known issue: the ligature «և» is often misread, so review the text before using it.",
      "«Այս սարքում» ռեժիմում հայերեն տեքստը ճանաչվում է անմիջապես ձեր բրաուզերում․ նկարը չի ուղարկվում սերվեր։",
    ],
    steps: ["Upload a photo or scan.", "Keep Armenian selected (add English/Russian if mixed).", "Review and correct the result, then copy."],
    faqs: [OCR_PRIVACY_FAQ, { q: "Does it support Western or Classical Armenian?", a: "The standard model is trained mainly on modern printed text. Classical orthography may need more corrections." }],
  },
  {
    id: "convert", href: "/convert", category: "convert", icon: "convert", indexable: true,
    name: "File converter", short: "Convert popular file formats online: PDF, Word, Excel, PowerPoint, images, HTML and more.",
    metaTitle: "Free File Converter: PDF, Word, Excel, Images",
    metaDescription: "Convert PDF, Word, Excel, PowerPoint, HTML, Markdown, CSV, JSON and images into each other. 150+ conversions, all in your browser.",
    intro: [
      "Pick a file and every format it can become is shown, grouped by family. Documents, spreadsheets, presentations, web pages, data files and images can all be converted into one another where it makes sense.",
      "Everything runs in your browser, so files are never uploaded. Some conversions are approximate: PDF to Word keeps text but not page layout, and Word or HTML to PDF is drawn as page images. Notes appear next to each choice.",
    ],
    steps: ["Drop a file in.", "Choose the format you want.", "Download the result."],
    faqs: [
      PRIVACY_FAQ,
      { q: "Is the layout kept when converting PDF to Word?", a: "Text is extracted into an editable Word file, but page layout and images are not recreated. Scanned PDFs have no text and need OCR first." },
      { q: "Can I select text in a PDF made from Word or HTML?", a: "Those PDFs are drawn as page images so every language and font renders correctly, which means the text can't be selected." },
    ],
  },
  {
    id: "cv-builder", href: "/cv-builder", category: "write", icon: "cv", indexable: true,
    name: "CV Studio", short: "Build a CV with 33 free templates in English, Armenian or Russian.",
    metaTitle: "Free CV Builder with AI: 33 Templates, No Sign-Up",
    metaDescription: "Create a professional CV with 33 free templates: pick colours, fonts and a photo. Export a PDF with no watermark.",
    intro: [
      "Choose from 33 templates: from a plain, ATS-friendly single column to beautiful sidebar and timeline layouts. Every template is free.",
      "Your CV is saved in this browser automatically. Download it as a PDF, Word file, picture or plain text.",
    ],
    steps: ["Fill in your details.", "Pick a template and language.", "Review the hints and export to PDF."],
    faqs: [{ q: "Where is my CV stored?", a: "In your browser's local storage. Export a JSON backup to move it to another device." }],
  },
  {
    id: "ai-assistant", href: "/ai", category: "write", icon: "sparkles", indexable: true,
    name: "AI Assistant", short: "Summarise, rewrite, translate and ask about text.",
    metaTitle: "AI writing assistant: summarize, rewrite, translate",
    metaDescription: "Paste text or load a document to summarise, rewrite, translate (English, Armenian, Russian), explain or ask questions.",
    intro: [
      "Paste text or load a TXT/PDF file. Text is sent to the AI only when you press Run, and only the text, never the file.",
      "Free usage has a daily limit because AI models cost money to run. We show how many requests you have left.",
    ],
    steps: ["Paste text or load a file.", "Choose a task and output language.", "Run and copy the result."],
    faqs: [{ q: "Is my text stored?", a: "We don't store your text. It's sent to the AI provider (OpenRouter) to generate the answer. Don't paste secrets." }],
  },
  {
    id: "document-summarizer", href: "/ai/document-summarizer", category: "write", icon: "summary", indexable: true,
    name: "Document summarizer", short: "Get the key points of a long document.",
    metaTitle: "AI document summarizer: PDF and text summaries",
    metaDescription: "Summarise a PDF or long text into an overview and key points with AI. English, Armenian and Russian output.",
    intro: [
      "Load a PDF with selectable text or paste text. You'll get a one-line overview followed by the key facts.",
      "For scanned PDFs, run OCR first and paste the result here.",
    ],
    steps: ["Load a PDF or paste text.", "Choose the summary language.", "Run."],
    faqs: [{ q: "How long can the document be?", a: "Free plans accept about 12,000 characters per request; Pro accepts more." }],
  },
  {
    id: "file-translator", href: "/translate", category: "write", icon: "translate", indexable: true,
    name: "AI File Translator", short: "Translate up to 10 documents at once into any language and get the same file back.",
    metaTitle: "Free AI Document Translator for Word, PDF and Excel",
    metaDescription: "Translate up to 10 files (DOCX, PPTX, XLSX, PDF, TXT, SRT, HTML, CSV, JSON) into any language with AI. You get the same file back, translated. Free.",
    intro: [
      "Upload up to ten documents (PDFs included) and choose a language: Armenian, Russian, English or almost any other. You receive the same kind of file back with the text translated, so slides stay slides, spreadsheets stay spreadsheets and subtitles keep their timing.",
      "AI can make mistakes in places, but the translator is tuned for the most accurate result: it keeps names, numbers and links unchanged, checks every passage, and retries weak ones with a stronger model. Review important documents before you rely on them.",
    ],
    steps: ["Add up to 10 files.", "Choose the language to translate into.", "Press Translate and download the translated files."],
    faqs: [
      { q: "Will the translation be perfect?", a: "AI translation is very good but can be wrong in places, especially with specialised terms, names and unusual wording. The tool aims for maximum accuracy and flags passages it is unsure about, but please review legal, medical and financial documents." },
      { q: "Do I get the same file format back?", a: "Yes for DOCX, PPTX, XLSX, TXT, Markdown, HTML, SRT/VTT, CSV and JSON. PDFs come back as PDFs again with the text translated, plus an editable Word copy. The tool reads the PDF text, translates it, and rebuilds a clean PDF." },
      { q: "Are my files stored?", a: "No. Files are opened in your browser; only the text is sent to the AI while translating, and nothing is stored on our servers." },
      { q: "Is there a limit?", a: "Up to 10 files per batch and a generous free daily amount of text. If you reach it, it resets the next day." },
    ],
  },
  {
    id: "exam-ai", href: "/exam-ai", category: "study", icon: "exam", flag: "examAi", indexable: true,
    name: "Exam & Study AI", short: "Photograph a test or type a question and get checked answers with explanations.",
    metaTitle: "Free AI answers to test questions from a photo or text",
    metaDescription: "Type or photograph a test question and get a clear AI answer with a short explanation. Free, no sign-up, Armenian, Russian and English.",
    intro: [
      "Add photos or a PDF of a test, or type a question. The AI reads the picture itself, so formulas and diagrams are kept, works out the type of test, solves every question and checks its answers.",
      "This tool is for studying and practice. Please don't use it during live exams or where it isn't allowed.",
    ],
    steps: ["Type the question or add a photo.", "Press “Get answer”.", "Read the answer and explanation."],
    faqs: [
      { q: "Which tests can it solve?", a: "Single and multiple choice, true or false, fill in the blank, matching, open questions, maths and science problems, programming and language tests. AI can still be wrong, so check important answers." },
      { q: "Is my photo uploaded?", a: "Yes. The photos you add are sent to our AI provider to be solved, and we don't keep them." },
    ],
  },
  {
    id: "office", href: "/office", category: "office", icon: "office", flag: "office", indexable: false,
    name: "Office Workspace", short: "Edit DOCX, XLSX and PPTX with ONLYOFFICE.",
    metaTitle: "Office Workspace", metaDescription: "Edit Word, Excel and PowerPoint-compatible files with ONLYOFFICE Docs.",
    intro: [], steps: [], faqs: [],
  },
];

export const ALL_TOOLS: ToolEntry[] = [...PDF_TOOLS, ...OTHER_TOOLS];

export function getPdfTool(id: string) {
  return PDF_TOOLS.find((t) => t.pdfTool === id);
}

export function getTool(id: string) {
  return ALL_TOOLS.find((t) => t.id === id);
}

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  pdf: "PDF",
  ocr: "Image & OCR",
  convert: "Convert",
  write: "Write",
  study: "Study",
  office: "Office",
};
