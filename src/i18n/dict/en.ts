import { appEn } from "./app-en";
const en = {
  site: {
    name: "SmartFileTools",
    /** The one-line description used on the home page, in metadata, structured data and the footer. */
    oneLiner: "SmartFileTools — free online PDF tools, converter, Armenian OCR and AI CV builder. No sign-up, no watermark.",
    tagline:
      "Free online file tools: convert, edit and read popular document formats in your browser.",
    description:
      "100% free online file converter and PDF tools: convert PDF, Word, Excel, PowerPoint, images, HTML and more. OCR with Armenian support, free CV builder with 33 templates and AI help. No sign-up, no upload, no watermark.",
  },
  seo: {
    homeTitle: "SmartFileTools · Free PDF Tools, Converter, OCR & CV",
    homeDescription: "SmartFileTools — free online PDF tools, converter, Armenian OCR and AI CV builder. No sign-up, no watermark.",
  },
  nav: {
    files: "Files",
    pdf: "PDF",
    ocr: "OCR",
    convert: "Convert",
    cv: "CV Studio",
    ai: "AI",
    translate: "Translate",
    exam: "Exam AI",
    dashboard: "Dashboard",
    home: "Home",
    me: "Me",
    menu: "Menu",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    skip: "Skip to content",
    language: "Language",
    theme: "Toggle light/dark theme",
    snow: "Turn snow on or off",
  },
  free: {
    pill: "100% Free",
    badge: "Everything is free · No sign-up · No watermark",
    forever: "Free forever",
    fair: "AI features have a fair daily limit so they stay free for everyone.",
  },
  ui: {
    done: "Done",
    share: "Share",
    linkCopied: "Link copied",
    download: "Download",
    downloadAll: "Download all",
    startOver: "Start over",
    failed: "That didn't work",
    working: "Working…",
    change: "Change",
    back: "Back",
    clear: "Clear",
    seeAll: "See all",
    copy: "Copy",
    copied: "Copied",
    chooseFile: "Choose a file or drop it here",
    chooseFiles: "Choose files or drop them here",
    limitHint: "Up to {size} per file · processed on your device",
    pasteHint: "or drag & drop, or paste with Ctrl+V / ⌘V",
    dropReplace: "Drop the file to open it instead",
    takePhoto: "Take a photo",
    notAdded: "Some files were not added",
    pageNotFound: "Page not found",
    notFoundBody: "This page doesn't exist or the feature isn't available yet.",
    goHome: "Go home",
    errorTitle: "Something went wrong",
    errorBody: "Your files weren't affected. Try again, or reload the page.",
    tryAgain: "Try again",
    preview: {
      show: "Preview",
      hide: "Hide preview",
      none: "Preview not available for this file type.",
      loading: "Loading preview…",
      slide: "Slide",
      page: "Page",
      firstPages: "Showing the first {n} pages",
    },
    edit: {
      edit: "Edit",
      save: "Save changes",
      cancel: "Cancel",
      edited: "Edited",
      saving: "Saving…",
      hintFormat:
        "Basic formatting is kept; some advanced styling may be simplified.",
      bold: "Bold",
      italic: "Italic",
      underline: "Underline",
      heading: "Heading",
      paragraph: "Text",
      bullets: "Bullets",
      numbers: "Numbering",
      undo: "Undo",
      redo: "Redo",
      align: "Align",
      addRow: "Add row",
      addCol: "Add column",
      delRow: "Delete row",
      delCol: "Delete column",
      slide: "Slide",
      slideTitle: "Title",
      slideBody: "Content (one line per bullet)",
      addSlide: "Add slide",
      delSlide: "Delete slide",
      slidePics:
        "This file has slides with pictures only; they can't be edited here.",
      badJson: "Invalid JSON: {msg}",
      tooMany: "Too large to edit here.",
      rotateL: "Rotate left",
      rotateR: "Rotate right",
      flipH: "Flip horizontal",
      flipV: "Flip vertical",
      brightness: "Brightness",
      contrast: "Contrast",
      saturation: "Saturation",
      blur: "Blur",
      gray: "Black & white",
      size: "Size (%)",
      crop: "Crop",
      cropL: "Left",
      cropT: "Top",
      cropR: "Right",
      cropB: "Bottom",
      addText: "Add text",
      textVal: "Text",
      textSize: "Size",
      color: "Color",
      reset: "Reset",
      toolSelect: "Select",
      toolText: "Add text",
      toolBox: "Cover (white box)",
      toolHighlight: "Highlight",
      pageN: "Page {n}",
      rotate: "Rotate",
      deletePage: "Delete page",
      moveUp: "Move up",
      moveDown: "Move down",
      clickHint: "Click on a page to place text, or drag to draw a box.",
      remove: "Remove",
      lastPage: "A PDF needs at least one page.",
    },
  },
  home: {
    h1a: "SmartFileTools:",
    h1b: "online file converter.",
    sub: "SmartFileTools is an online, browser-based web tool: convert, edit and read PDF, Word, Excel, PowerPoint, images and other popular formats with OCR and AI. Completely free, no installation needed.",
    ctaConvert: "Convert a file for free",
    ctaPdf: "Explore PDF tools",
    stats: [
      { n: "{n}", label: "ways to convert" },
      { n: "0", label: "files uploaded" },
      { n: "$0", label: "forever" },
      { n: "{tr}", label: "languages to translate into" },
      { n: "{cv}", label: "free CV templates" },
      { n: "{tools}", label: "free tools" },
      { n: "3", label: "site languages" },
      { n: "10", label: "files at once" },
    ],
    converterEyebrow: "Converter",
    converterTitle: "{n} ways to convert, all free",
    converterDesc:
      "Pick a file, pick a format. No upload, no sign-up, no watermark, ever.",
    openConverter: "Open the converter",
    popular: "Popular conversions",
    pdfEyebrow: "PDF",
    pdfTitle: "Every everyday PDF task",
    pdfDesc:
      "Merge, split, rotate, reorder, watermark and more. Fast, private and free.",
    allPdf: "All PDF tools",
    moreEyebrow: "Beyond PDF",
    moreTitle: "OCR, CV templates and AI",
    principles: [
      {
        title: "Free, really",
        body: "Every tool is free to use. No trial, no paywall, no watermark on your files.",
      },
      {
        title: "Private by default",
        body: "PDF, OCR and conversion tools run on your device. Files are never uploaded for those tools.",
      },
      {
        title: "Honest results",
        body: "We show real before/after sizes, OCR confidence and what isn't supported, no fake buttons.",
      },
    ],
    howEyebrow: "How it works",
    howTitle: "Three steps. No account.",
    steps: [
      {
        title: "Drop your file",
        body: "Drag any PDF, document, spreadsheet, slide deck or image onto the page.",
      },
      {
        title: "Pick a format",
        body: "We show every format your file can become, grouped and explained.",
      },
      {
        title: "Download",
        body: "Your result is ready in seconds, processed on your own device.",
      },
    ],
    faqTitle: "Questions, answered",
    faqLead: "Short answers, each with a button so you can try it right away.",
    faqMoreTitle: "Still curious?",
    faqMoreBody: "Ask our AI assistant anything about your file or text.",
    faqMoreBtn: "Ask the AI",
    faq: [
      {
        q: "Is SmartFileTools really free?",
        a: "Yes. All converters, PDF tools, OCR and the CV builder are free with no sign-up and no watermark. AI features have a fair daily limit because AI models cost money to run.",
        tag: "Yes, free",
        link: "See all tools",
      },
      {
        q: "Are my files uploaded to a server?",
        a: "No. Converters, PDF tools and OCR run entirely in your browser, so your files never leave your device. AI features send only the text you choose to run.",
        tag: "No uploads",
        link: "Try a PDF tool",
      },
      {
        q: "Which formats can I convert?",
        a: "PDF, Word (DOCX), Excel (XLSX), PowerPoint (PPTX), TXT, RTF, Markdown, HTML, CSV, TSV, JSON and images (JPG, PNG, WEBP, GIF, BMP, AVIF, SVG), over {n} conversion pairs.",
        tag: "{n}+ pairs",
        link: "Convert a file",
      },
      {
        q: "Can I copy the text from a photo or a scan?",
        a: "Yes. Add a picture and you get its text, ready to copy, in Armenian, English or Russian. Armenian recognition is in beta, so give the result a quick check.",
        tag: "Yes, with OCR",
        link: "Read a photo",
      },
      {
        q: "Can I make a CV for a job application?",
        a: "Yes. Pick a template, fill in your details and download your CV as a PDF, without a watermark.",
        tag: "No watermark",
        link: "Build my CV",
      },
      {
        q: "Does it work on my phone?",
        a: "Yes. It runs in the browser on iPhone and Android, and you can add it to your home screen to open it like an app.",
        tag: "Yes",
        link: "Browse tools",
      },
      {
        q: "Does it work in Armenian and Russian?",
        a: "Yes. The whole site is available in English, Armenian and Russian, and OCR and the CV builder support Armenian text.",
        tag: "3 languages",
        link: "Try Armenian OCR",
      },
      {
        q: "Is there a browser extension?",
        a: "Yes. With the Chrome extension you can get text from any picture, translate selected text and save a page as PDF without leaving the page you are on.",
        tag: "For Chrome",
        link: "Get the extension",
      },
    ],
    ctaTitle: "Ready? It takes ten seconds.",
    ctaBody:
      "Drop a file and see everything it can become. Free, private, no account.",
    ctaBtn: "Start converting",
  },
  footer: {
    colPdf: "PDF tools",
    colTools: "Tools",
    colConvert: "Popular conversions",
    colCompany: "Company",
    pricing: "Free forever",
    privacy: "Privacy",
    rights:
      "All rights reserved. Files in PDF, OCR and converter tools are processed on your device.",
    madeFor: "Made for people who just want their file to work.",
  },
  toolPage: {
    breadcrumbHome: "Home",
    localPrivacy: "Runs in your browser. Your files are not uploaded.",
    aiPrivacy: "Text is sent to the AI only when you press Run.",
    about: "About this tool",
    how: "How it works",
    questions: "Questions",
    related: "Related tools",
    embedTitle: "Add this tool to your website",
    embedBody: "Copy this code into your page. It is free, needs no key, and the files stay on your visitor's device.",
    embedCopy: "Copy code",
    embedCopied: "Copied",
    freeNote: "Free to use, no sign-up, no watermark.",
  },
  hubs: {
    pdfTitle: "Free PDF tools",
    pdfBody:
      "Fast, free and private. Every PDF tool runs on your device. Nothing is uploaded.",
    convertAll: "All file conversions",
    convertAllBody:
      "Pick the conversion you need. Every one is free and runs in your browser.",
  },
  convert: {
    dropTitle: "Drop a file here to convert it",
    dropHint:
      "PDF · Word · Excel · PowerPoint · images · HTML · Markdown · CSV · JSON · TXT and more",
    convertTo: "Convert to",
    pickFormat: "Pick a format",
    convertBtn: "Convert to {fmt}",
    noTargets: "No conversions available for this file yet",
    all: "All {n} conversions: what turns into what",
    canBecome: "can become",
    unknown: "Unknown type",
    converting: "Converting to {fmt}",
    wrongFile:
      "This page converts {from} files. Drop a {from} file to continue.",
    groups: {
      document: "Documents",
      presentation: "Presentations",
      spreadsheet: "Spreadsheets",
      web: "Web",
      data: "Data",
      image: "Images",
    },
    notes: {
      pdfHtml:
        "Headings, paragraphs, lists and tables become editable HTML. Original fonts and exact layout aren't kept; scanned pages become pictures.",
      pdfText: "Extracts selectable text. Scanned PDFs need OCR.",
      pdfDocx:
        "Text only: page layout and images aren't kept. Scanned PDFs need OCR.",
      pdfPptx: "Each PDF page becomes a slide (as a picture).",
      rtfTxt: "Plain text only; formatting is removed.",
      jsonTable: "Needs an array of flat objects.",
      svgPng: "Rendered at the SVG's own size.",
      gifFrame: "Only the first frame is converted.",
      embedSvg:
        "Embeds the picture inside an SVG (it is not traced into vectors).",
      pagesPicture:
        "Slides are drawn as pictures, and documents in scripts such as Chinese or Arabic too; their text can't be selected.",
    },
  },
  formats: {
    pdf: {
      name: "PDF",
      full: "Portable Document Format",
      about:
        "PDF keeps a document looking identical on every device, which makes it the standard for sharing, printing and signing.",
    },
    docx: {
      name: "DOCX",
      full: "Microsoft Word document",
      about:
        "DOCX is the editable Word format used for letters, reports and CVs, readable by Word, Google Docs, LibreOffice and Pages.",
    },
    pptx: {
      name: "PPTX",
      full: "PowerPoint presentation",
      about:
        "PPTX stores slide decks with text, images and layouts, opened by PowerPoint, Keynote and Google Slides.",
    },
    xlsx: {
      name: "XLSX",
      full: "Excel workbook",
      about:
        "XLSX holds spreadsheets with rows, columns and formulas, opened by Excel, Google Sheets and LibreOffice.",
    },
    txt: {
      name: "TXT",
      full: "Plain text",
      about:
        "TXT is the simplest text format: no styling, opens everywhere and is perfect for notes and clean copy-paste.",
    },
    rtf: {
      name: "RTF",
      full: "Rich Text Format",
      about:
        "RTF is an old but widely compatible format that keeps basic formatting and opens in almost any word processor.",
    },
    md: {
      name: "MD",
      full: "Markdown",
      about:
        "Markdown is lightweight text formatting used by developers, writers and note-taking apps like Obsidian and Notion.",
    },
    html: {
      name: "HTML",
      full: "Web page",
      about:
        "HTML is the language of web pages; it can be opened in any browser and edited in any code editor.",
    },
    csv: {
      name: "CSV",
      full: "Comma-separated values",
      about:
        "CSV is a plain table format exported by spreadsheets and databases and imported by almost every data tool.",
    },
    tsv: {
      name: "TSV",
      full: "Tab-separated values",
      about:
        "TSV is like CSV but separated by tabs, which avoids problems with commas inside your data.",
    },
    json: {
      name: "JSON",
      full: "JSON data",
      about:
        "JSON is the standard structured-data format for APIs, apps and configuration files.",
    },
    jpg: {
      name: "JPG",
      full: "JPEG image",
      about:
        "JPG is the most common photo format: small files and wide support, with some compression loss.",
    },
    png: {
      name: "PNG",
      full: "PNG image",
      about:
        "PNG is a lossless image format with transparency, ideal for screenshots, logos and graphics.",
    },
    webp: {
      name: "WEBP",
      full: "WebP image",
      about:
        "WEBP is a modern web image format that makes files smaller than JPG or PNG at similar quality.",
    },
    gif: {
      name: "GIF",
      full: "GIF image",
      about:
        "GIF is a classic image format for simple graphics and short animations.",
    },
    bmp: {
      name: "BMP",
      full: "Bitmap image",
      about:
        "BMP is an uncompressed image format from Windows, simple and widely readable but large.",
    },
    avif: {
      name: "AVIF",
      full: "AVIF image",
      about:
        "AVIF is a next-generation image format with excellent compression at high quality.",
    },
    svg: {
      name: "SVG",
      full: "Scalable Vector Graphics",
      about:
        "SVG is a vector image format that stays sharp at any size, used for logos and icons on the web.",
    },
  },
  pair: {
    title: "{a} to {b} Converter: Free Online, No Upload",
    description:
      "Convert {a} to {b} online for free. No sign-up, no watermark, and your file never leaves your device. Fast {a} to {b} conversion in your browser.",
    h1: "Convert {a} to {b} online",
    lead: "Turn your {a} file into {b} in seconds. 100% free, private and unlimited. Everything happens in your browser.",
    howTitle: "How to convert {a} to {b}",
    steps: [
      "Drop your {a} file into the box above.",
      "Check that {b} is selected as the target format.",
      "Press Convert and download your {b} file.",
    ],
    whatIs: "What are {a} and {b}?",
    faqTitle: "{a} to {b}: frequently asked questions",
    faq: [
      {
        q: "Is the {a} to {b} converter free?",
        a: "Yes, completely free. There is no sign-up, no watermark and no limit on how many files you convert.",
      },
      {
        q: "Is my {a} file uploaded anywhere?",
        a: "No. The conversion runs inside your browser, so your {a} file stays on your device.",
      },
    ],
    drop: "Drop your {a} file here",
    related: "More conversions",
    fromSame: "Convert {a} to other formats",
    toSame: "Convert other formats to {b}",
  },
  exam: {
    note: "For study and practice only. Don't use it during live exams or anywhere it isn't allowed.",
    step1: "1. Add your question",
    step1Hint:
      "Type or paste it below, or add a photo and the text appears here.",
    placeholder:
      "Example:\nWhat is the capital of France?\nA) Berlin\nB) Paris\nC) Madrid",
    photoTitle: "Add a photo of the question",
    photoHint: "Take a photo or choose an image",
    photoLang: "Language in the photo:",
    reading: "Reading the photo…",
    getAnswer: "2. Get answer",
    answer: "Answer",
    errNoText:
      "Couldn't read any text from the photo. Try a clearer photo, or type the question.",
    errRead:
      "Couldn't read the photo. Check your connection and try again, or type the question.",
    errEmpty: "Type a question or add a photo first.",
    notConfigured: "AI is not set up",
    notConfiguredBody:
      "Add OPENROUTER_API_KEY to .env.local to turn on answers.",
    limit: "You've used today's free AI answers. They reset every day.",
    title: "Exam & Study AI",
    short:
      "Type or photograph a question and get a clear, simple answer for free.",
  },
  cv: {
    language: "CV language",
    template: "Template",
    templates: "Templates",
    chooseTemplate: "Choose a template",
    allFree: "All templates are free",
    atsSafe: "ATS-safe",
    accent: "Colour",
    font: "Font",
    fonts: { sans: "Modern", serif: "Classic", mono: "Tech" },
    photo: "Photo",
    addPhoto: "Add photo",
    removePhoto: "Remove",
    copyText: "Copy text",
    backup: "Backup",
    restore: "Restore",
    exportPdf: "Export PDF",
    edit: "Edit",
    preview: "Preview",
    livePreview:
      "Live preview · A4 · Export uses your browser's “Save as PDF”. Free, no watermark.",
    badBackup: "That file isn't a SmartFileTools CV backup.",
    suggestions: "Suggestions",
    fullName: "Full name",
    headline: "Headline",
    email: "Email",
    phone: "Phone",
    location: "Location",
    links: "Links",
    commaSeparated: "Comma-separated",
    summary: "Profile summary",
    summaryHint: "2–3 sentences about what you do and what you're looking for.",
    improveAi: "Improve with AI",
    aiLeft: "{n} AI requests left today",
    useThis: "Use this",
    dismiss: "Dismiss",
    experience: "Experience",
    role: "Role {n}",
    removeRole: "Remove role",
    jobTitle: "Job title",
    company: "Company",
    start: "Start",
    endPresent: "End (empty = present)",
    end: "End",
    achievements: "Achievements (one per line)",
    addRole: "Add role",
    education: "Education",
    entry: "Entry {n}",
    removeEdu: "Remove education entry",
    degree: "Degree / course",
    school: "School",
    details: "Details",
    addEdu: "Add education",
    skills: "Skills",
    languages: "Languages",
    languagesHint: "e.g. Armenian (native), English (C1)",
    templatesTitle: "CV templates",
    templatesLead:
      "12 beautiful, professional templates: pick one, fill in your details and export a PDF. Free, no sign-up, no watermark.",
    tplH1: "{name} CV template",
    tplTitle: "{name} CV Template: Free, Editable, Export to PDF",
    tplDesc:
      "Free {name} CV template: customise colours, fonts and photo, then export to PDF with no watermark. No sign-up needed.",
    useTemplate: "Use this template",
  },
  pricing: {
    title: "Everything is free",
    lead: "SmartFileTools is free for everyone. No trial, no credit card, no watermark.",
    freeTitle: "Free, forever",
    bullets: [
      "All PDF tools, OCR and file conversions in your browser",
      "CV Studio with 33 templates and PDF export",
      "Exam & Study AI answers and AI writing help",
      "No sign-up, no watermark, no file upload for core tools",
    ],
    fairTitle: "A note on AI",
    fairBody:
      "AI features (writing help, summaries, exam answers) cost money to run, so each visitor gets a fair number of free requests every day. Everything else is unlimited.",
    start: "Start using tools",
  },
  app: appEn,
} as const;

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Widen<U>[]
    : T extends object
      ? { -readonly [K in keyof T]: Widen<T[K]> }
      : T;
export type Dict = Widen<typeof en>;
export default en as Dict;
