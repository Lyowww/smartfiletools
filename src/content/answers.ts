import type { Locale } from "@/i18n/config";

type A = Record<Locale, string>;

/**
 * One quotable sentence per tool, shown right under the page title. It says what the tool is, that it is free
 * and where it runs, so search and AI assistants can lift it as the answer. Facts match the tool's code.
 */
export const TOOL_ANSWERS: Record<string, A> = {
  "pdf-merge": {
    en: "SmartFileTools Merge PDF is a free online tool that combines several PDF files into one document, in the order you choose, directly in your browser without uploading the files.",
    hy: "SmartFileTools Միացնել PDF-ը անվճար առցանց գործիք է, որը մի քանի PDF ֆայլ միացնում է մեկ փաստաթղթի՝ ձեր ընտրած հերթականությամբ, ուղիղ բրաուզերում՝ առանց ֆայլերը վերբեռնելու։",
    ru: "SmartFileTools «Объединить PDF» — бесплатный онлайн-инструмент, который соединяет несколько PDF-файлов в один документ в нужном порядке прямо в браузере, без загрузки файлов на сервер.",
  },
  "pdf-split": {
    en: "SmartFileTools Split PDF is a free online tool that splits a PDF into separate files by page ranges or every N pages, in your browser without uploading the file.",
    hy: "SmartFileTools Բաժանել PDF-ը անվճար առցանց գործիք է, որը PDF-ը բաժանում է առանձին ֆայլերի՝ էջերի միջակայքերով կամ ամեն N էջը, բրաուզերում՝ առանց ֆայլը վերբեռնելու։",
    ru: "SmartFileTools «Разделить PDF» — бесплатный онлайн-инструмент, который делит PDF на отдельные файлы по диапазонам страниц или по N страниц, в браузере и без загрузки файла.",
  },
  "pdf-compress": {
    en: "SmartFileTools Optimize PDF is a free online tool that rebuilds a PDF's internal structure without losing quality, which can reduce its size; photo-heavy files may not shrink.",
    hy: "SmartFileTools Օպտիմալացնել PDF-ը անվճար առցանց գործիք է, որը վերակառուցում է PDF-ի ներքին կառուցվածքը՝ առանց որակի կորստի, ինչը կարող է փոքրացնել չափը. նկարներով հարուստ ֆայլերը կարող են չփոքրանալ։",
    ru: "SmartFileTools «Оптимизировать PDF» — бесплатный онлайн-инструмент, который без потери качества перестраивает внутреннюю структуру PDF и может уменьшить размер; файлы с множеством фото могут не уменьшиться.",
  },
  "pdf-rotate": {
    en: "SmartFileTools Rotate PDF is a free online tool that rotates all or selected PDF pages by 90°, 180° or 270° and saves the rotation into the file, in your browser.",
    hy: "SmartFileTools Պտտել PDF-ը անվճար առցանց գործիք է, որը պտտում է PDF-ի բոլոր կամ ընտրված էջերը 90°, 180° կամ 270° և պտույտը պահում է ֆայլում՝ բրաուզերում։",
    ru: "SmartFileTools «Повернуть PDF» — бесплатный онлайн-инструмент, который поворачивает все или выбранные страницы PDF на 90°, 180° или 270° и сохраняет поворот в файле, в браузере.",
  },
  "pdf-reorder": {
    en: "SmartFileTools Reorder pages is a free online tool that shows PDF page thumbnails so you can drag pages into a new order and save the result, in your browser.",
    hy: "SmartFileTools Վերադասավորել էջերը անվճար առցանց գործիք է, որը ցույց է տալիս PDF-ի էջերի մանրապատկերները, որպեսզի քաշելով նոր հերթականություն տաք և պահեք արդյունքը՝ բրաուզերում։",
    ru: "SmartFileTools «Переставить страницы» — бесплатный онлайн-инструмент, который показывает миниатюры страниц PDF, чтобы вы перетащили их в новый порядок и сохранили результат, в браузере.",
  },
  "pdf-watermark": {
    en: "SmartFileTools Watermark PDF is a free online tool that stamps a text watermark such as DRAFT or CONFIDENTIAL, with adjustable opacity, on every page of a PDF, in your browser.",
    hy: "SmartFileTools Ջրանշան PDF-ին անվճար առցանց գործիք է, որը PDF-ի բոլոր էջերին դնում է տեքստային ջրանշան (օր.՝ DRAFT)՝ կարգավորվող թափանցիկությամբ, բրաուզերում։",
    ru: "SmartFileTools «Водяной знак для PDF» — бесплатный онлайн-инструмент, который наносит текстовый водяной знак вроде DRAFT или CONFIDENTIAL с настраиваемой прозрачностью на каждую страницу PDF, в браузере.",
  },
  "pdf-extract": {
    en: "SmartFileTools Extract pages is a free online tool that saves the PDF pages you select as a new PDF, which is also the way to remove the pages you don't want, in your browser.",
    hy: "SmartFileTools Առանձնացնել էջերը անվճար առցանց գործիք է, որը ձեր ընտրած էջերը պահում է որպես նոր PDF, ինչպես նաև թույլ է տալիս հեռացնել անցանկալի էջերը՝ բրաուզերում։",
    ru: "SmartFileTools «Извлечь страницы» — бесплатный онлайн-инструмент, который сохраняет выбранные страницы PDF как новый файл, а значит позволяет и удалить ненужные страницы, в браузере.",
  },
  "pdf-images-to-pdf": {
    en: "SmartFileTools Images to PDF is a free online tool that turns JPG, PNG or WEBP pictures into one PDF in your browser, without uploading them.",
    hy: "SmartFileTools Նկարներից PDF-ը անվճար առցանց գործիք է, որը JPG, PNG կամ WEBP նկարներից ստեղծում է մեկ PDF՝ բրաուզերում, առանց վերբեռնելու։",
    ru: "SmartFileTools «Изображения в PDF» — бесплатный онлайн-инструмент, который превращает картинки JPG, PNG или WEBP в один PDF в браузере, без загрузки на сервер.",
  },
  "pdf-to-images": {
    en: "SmartFileTools PDF to images is a free online tool that exports each page of a PDF as a PNG or JPG picture in your browser, without uploading the file.",
    hy: "SmartFileTools PDF-ից նկարներ գործիքը անվճար առցանց գործիք է, որը PDF-ի յուրաքանչյուր էջը արտահանում է որպես PNG կամ JPG՝ բրաուզերում, առանց ֆայլը վերբեռնելու։",
    ru: "SmartFileTools «PDF в изображения» — бесплатный онлайн-инструмент, который экспортирует каждую страницу PDF как PNG или JPG в браузере, без загрузки файла.",
  },
  "pdf-to-text": {
    en: "SmartFileTools PDF to text is a free online tool that copies the selectable text out of a PDF in your browser; scanned PDFs with no real text need OCR instead.",
    hy: "SmartFileTools PDF-ից տեքստ գործիքը անվճար առցանց գործիք է, որը PDF-ից պատճենում է նշելի տեքստը՝ բրաուզերում. իրական տեքստ չունեցող սկանավորված PDF-ների համար անհրաժեշտ է OCR։",
    ru: "SmartFileTools «PDF в текст» — бесплатный онлайн-инструмент, который копирует выделяемый текст из PDF в браузере; для сканов без настоящего текста нужен OCR.",
  },
  "pdf-metadata": {
    en: "SmartFileTools PDF metadata is a free online tool that shows and edits a PDF's title, author, subject and keywords in your browser.",
    hy: "SmartFileTools PDF մետատվյալները անվճար առցանց գործիք է, որը ցույց է տալիս և խմբագրում PDF-ի վերնագիրը, հեղինակը, թեման և բանալի բառերը՝ բրաուզերում։",
    ru: "SmartFileTools «Метаданные PDF» — бесплатный онлайн-инструмент, который показывает и редактирует заголовок, автора, тему и ключевые слова PDF в браузере.",
  },
  "image-to-text": {
    en: "SmartFileTools Image to Text is a free online OCR tool that turns photos and scans into editable text in English, Russian and Armenian, including formulas and symbols with AI, or entirely on your device without uploading the image.",
    hy: "SmartFileTools Նկարից տեքստը անվճար առցանց OCR գործիք է, որը լուսանկարներից և սկաներից հանում է խմբագրելի տեքստ՝ անգլերեն, ռուսերեն և հայերեն. AI-ով կարդում է նաև բանաձևեր և նշաններ, իսկ սարքի ռեժիմում նկարը չի վերբեռնվում։",
    ru: "SmartFileTools «Изображение в текст» — бесплатный онлайн-OCR, который превращает фото и сканы в редактируемый текст на английском, русском и армянском: с ИИ читает и формулы с символами, а в режиме на устройстве изображение не загружается.",
  },
  "armenian-ocr": {
    en: "SmartFileTools Armenian OCR is a free online tool that recognises Armenian (Հայերեն) text in images and scans, with AI for the best accuracy or on your device without uploading the image; review the result.",
    hy: "SmartFileTools Հայերեն OCR-ը անվճար առցանց գործիք է, որը նկարներում և սկաններում ճանաչում է հայերեն տեքստը՝ AI-ով՝ առավելագույն ճշգրտության համար, կամ ձեր սարքում՝ առանց նկարը վերբեռնելու. ստուգեք արդյունքը։",
    ru: "SmartFileTools «Армянский OCR» — бесплатный онлайн-инструмент, который распознаёт армянский текст на изображениях и сканах: с ИИ для максимальной точности или на вашем устройстве без загрузки изображения; проверяйте результат.",
  },
  convert: {
    en: "SmartFileTools File converter is a free online converter that turns PDF, Word, Excel, PowerPoint, images, HTML, Markdown, CSV, JSON and other formats into one another in your browser, without uploading the file.",
    hy: "SmartFileTools Ֆայլերի փոխարկիչը անվճար առցանց փոխարկիչ է, որը PDF, Word, Excel, PowerPoint, նկարներ, HTML, Markdown, CSV, JSON և այլ ձևաչափերը փոխարկում է միմյանց՝ բրաուզերում, առանց ֆայլը վերբեռնելու։",
    ru: "SmartFileTools «Конвертер файлов» — бесплатный онлайн-конвертер, который превращает PDF, Word, Excel, PowerPoint, изображения, HTML, Markdown, CSV, JSON и другие форматы друг в друга в браузере, без загрузки файла.",
  },
  "cv-builder": {
    en: "SmartFileTools CV Studio is a free online CV builder with 33 templates, optional AI help and print-ready PDF export, in English, Armenian or Russian, with no sign-up and no watermark.",
    hy: "SmartFileTools CV ստուդիան անվճար առցանց CV ստեղծող է՝ 33 ձևանմուշով, ընտրովի AI օգնությամբ և տպման համար պատրաստ PDF արտահանմամբ՝ հայերեն, ռուսերեն կամ անգլերեն, առանց գրանցման և ջրանշանի։",
    ru: "SmartFileTools «Конструктор резюме» — бесплатный онлайн-конструктор с 33 шаблонами, необязательной помощью ИИ и экспортом в PDF для печати на английском, армянском или русском, без регистрации и водяных знаков.",
  },
  "ai-assistant": {
    en: "SmartFileTools AI Assistant is a free online tool that summarises, rewrites, improves, translates and explains the text you paste, with a fair daily limit and no sign-up.",
    hy: "SmartFileTools AI օգնականը անվճար առցանց գործիք է, որը ամփոփում, վերաշարադրում, լավացնում, թարգմանում և բացատրում է ձեր տեղադրած տեքստը՝ արդար օրական սահմանով և առանց գրանցման։",
    ru: "SmartFileTools «ИИ-ассистент» — бесплатный онлайн-инструмент, который кратко пересказывает, переписывает, улучшает, переводит и объясняет вставленный вами текст, с честным дневным лимитом и без регистрации.",
  },
  "document-summarizer": {
    en: "SmartFileTools Document summarizer is a free online AI tool that turns a long document into its key points; only the text you submit is sent for processing.",
    hy: "SmartFileTools Փաստաթղթի ամփոփիչը անվճար առցանց AI գործիք է, որը երկար փաստաթուղթը վերածում է հիմնական կետերի. մշակման է ուղարկվում միայն ձեր ներկայացրած տեքստը։",
    ru: "SmartFileTools «Суммаризатор документов» — бесплатный онлайн-инструмент на базе ИИ, который превращает длинный документ в ключевые мысли; на обработку отправляется только присланный вами текст.",
  },
  "file-translator": {
    en: "SmartFileTools AI File Translator is a free online tool that translates up to 10 Word, PowerPoint, Excel, PDF, text, subtitle or data files at once into any language and returns the same type of file.",
    hy: "SmartFileTools AI ֆայլերի թարգմանիչը անվճար առցանց գործիք է, որը միանգամից թարգմանում է մինչև 10 Word, PowerPoint, Excel, PDF, տեքստային, սուբտիտրերի կամ տվյալների ֆայլ ցանկացած լեզվով և վերադարձնում նույն տեսակի ֆայլը։",
    ru: "SmartFileTools «ИИ-переводчик файлов» — бесплатный онлайн-инструмент, который переводит до 10 файлов Word, PowerPoint, Excel, PDF, текста, субтитров или данных сразу на любой язык и возвращает файл того же типа.",
  },
  "exam-ai": {
    en: "SmartFileTools Exam & Study AI is a free online tool where you type or photograph a question and get a simple, clear answer, with a fair daily limit and no sign-up.",
    hy: "SmartFileTools Քննական և ուսումնական AI-ը անվճար առցանց գործիք է, որտեղ մուտքագրում կամ լուսանկարում եք հարցը և ստանում պարզ, հստակ պատասխան՝ արդար օրական սահմանով և առանց գրանցման։",
    ru: "SmartFileTools «ИИ для экзаменов и учёбы» — бесплатный онлайн-инструмент: введите или сфотографируйте вопрос и получите простой, понятный ответ, с честным дневным лимитом и без регистрации.",
  },
};
