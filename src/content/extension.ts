import type { Locale } from "@/i18n/config";
import type { ContentSection } from "@/components/marketing/content-page";

export interface ExtensionCopy {
  metaTitle: string;
  metaDescription: string;
  title: string;
  answer: string;
  lead: string;
  addToChrome: string;
  sections: ContentSection[];
  faqTitle: string;
  faqs: { q: string; a: string }[];
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
}

export const EXTENSION: Record<Locale, ExtensionCopy> = {
  en: {
    metaTitle: "SmartFileTools Chrome extension: free OCR and PDF tools",
    metaDescription: "Free Chrome extension with a side panel: convert PDF and images, use AI on any text, read text from screenshots (Armenian, English, Russian).",
    title: "SmartFileTools for Chrome",
    answer: "The SmartFileTools Chrome extension is a free side panel that converts PDF and image files on your device, translates and improves text with AI, and reads text from images and screenshots, including Armenian.",
    lead: "Your file tools beside any web page, without opening the website.",
    addToChrome: "Add to Chrome",
    sections: [
      {
        h: "What it does",
        bullets: [
          "Convert files in the side panel: compress, merge, split and rotate PDFs, PDF to Word, text, JPG or PNG, and images to PDF. Files stay on your device.",
          "Use AI on any text: translate, improve, summarize, rewrite, explain, pull out key points, humanize, check for AI writing or ask a question.",
          "Right-click an image, or press Alt+Shift+S and drag over the screen, to get its text in Armenian, English or Russian.",
          "Select text on a page, right-click it and send it straight to the AI tab.",
          "Save the current page as PDF.",
        ],
      },
      {
        h: "Privacy and permissions",
        paras: [
          "OCR runs inside the extension with bundled language data. AI text is sent to smartfiletools.app only after you press an action, and we don't store it. The extension doesn't ask for access to all websites or to your browsing history: it works only on the page you act on, after your click.",
        ],
        bullets: ["Permissions: side panel, context menus, active tab, scripting and storage, plus the smartfiletools.app address.", "Interface in English, Armenian and Russian, with light and dark themes and keyboard navigation."],
        note: "Armenian recognition is in beta: please review the result, especially the letter «և».",
      },
      {
        h: "How to use it",
        paras: ["Add the extension to Chrome, pin its icon and press “Open side panel”. Drop a file into the panel, or right-click an image or selected text on any page."],
      },
    ],
    faqTitle: "Questions",
    faqs: [
      { q: "Is the extension free?", a: "Yes. It is free, with no sign-up and no watermark." },
      { q: "Are my images uploaded?", a: "No. Text in images is recognised on your device. Only text you select for AI is sent, and only when you press an action." },
      { q: "Which languages can it read?", a: "Armenian, English and Russian. Armenian recognition is in beta." },
      { q: "Why is there a daily limit on AI?", a: "AI is free for everyone, so each visitor has a fair daily allowance. The number left is shown in the side panel." },
      { q: "Which browsers does it work in?", a: "Google Chrome and other Chromium-based browsers that support Chrome extensions." },
    ],
    ctaTitle: "Prefer the website?",
    ctaText: "Everything works there too, online in your browser, with no installation needed.",
    ctaButton: "Open the tools",
  },
  hy: {
    metaTitle: "SmartFileTools Chrome ընդլայնում՝ OCR և PDF գործիքներ",
    metaDescription: "Անվճար Chrome ընդլայնում կողային վահանակով՝ փոխարկեք PDF և նկարներ, օգտագործեք AI, հանեք տեքստը սքրինշոթից (հայերեն, անգլերեն, ռուսերեն)։",
    title: "SmartFileTools Chrome-ի համար",
    answer: "SmartFileTools Chrome ընդլայնումը անվճար կողային վահանակ է, որը ձեր սարքում փոխարկում է PDF և նկարներ, AI-ով թարգմանում և լավացնում է տեքստը և հանում է տեքստը նկարներից ու սքրինշոթներից, այդ թվում՝ հայերեն։",
    lead: "Ձեր ֆայլերի գործիքները՝ ցանկացած էջի կողքին, առանց կայքը բացելու։",
    addToChrome: "Ավելացնել Chrome-ում",
    sections: [
      {
        h: "Ինչ է անում",
        bullets: [
          "Փոխարկեք ֆայլերը կողային վահանակում՝ սեղմեք, միավորեք, բաժանեք և պտտեք PDF, PDF → Word, տեքստ, JPG կամ PNG, նկարներից PDF։ Ֆայլերը մնում են ձեր սարքում։",
          "Օգտագործեք AI ցանկացած տեքստի համար՝ թարգմանել, լավացնել, համառոտել, վերաշարադրել, բացատրել, առանձնացնել գլխավորը, մարդկայնացնել, ստուգել՝ AI-ն է գրել, թե ոչ, կամ հարց տալ։",
          "Աջ սեղմեք նկարի վրա կամ սեղմեք Alt+Shift+S և ընտրեք էկրանի հատվածը՝ տեքստը ստանալու համար (հայերեն, անգլերեն, ռուսերեն)։",
          "Ընտրեք տեքստը էջում, աջ սեղմեք և ուղարկեք անմիջապես AI բաժին։",
          "Պահեք ընթացիկ էջը որպես PDF։",
        ],
      },
      {
        h: "Գաղտնիություն և թույլտվություններ",
        paras: ["OCR-ը աշխատում է ընդլայնման ներսում՝ ներկառուցված լեզվային տվյալներով։ AI-ի տեքստը smartfiletools.app է ուղարկվում միայն գործողությունը սեղմելուց հետո, և մենք այն չենք պահում։ Ընդլայնումը չի պահանջում հասանելիություն բոլոր կայքերին կամ ձեր դիտման պատմությանը․ այն աշխատում է միայն այն էջում, որտեղ դուք եք գործողություն անում՝ ձեր սեղմումից հետո։"],
        bullets: ["Թույլտվություններ՝ կողային վահանակ, համատեքստային մենյու, ակտիվ էջ, սկրիպտներ և պահոց, ինչպես նաև smartfiletools.app հասցեն։", "Ինտերֆեյս՝ հայերեն, անգլերեն և ռուսերեն, լուսավոր և մութ թեմաներ, ստեղնաշարով կառավարում։"],
        note: "Հայերենի ճանաչումը բետա է. ստուգեք արդյունքը, հատկապես «և» տառը։",
      },
      {
        h: "Ինչպես օգտագործել",
        paras: ["Ավելացրեք ընդլայնումը Chrome-ում, ամրացրեք պատկերակը և սեղմեք «Բացել կողային վահանակը»։ Գցեք ֆայլը վահանակի մեջ կամ աջ սեղմեք էջի նկարի կամ ընտրած տեքստի վրա։"],
      },
    ],
    faqTitle: "Հարցեր",
    faqs: [
      { q: "Ընդլայնումն անվճա՞ր է։", a: "Այո։ Անվճար է՝ առանց գրանցման և ջրանշանի։" },
      { q: "Նկարներս վերբեռնվո՞ւմ են։", a: "Ոչ։ Նկարների տեքստը ճանաչվում է ձեր սարքում։ Ուղարկվում է միայն AI-ի համար ընտրած տեքստը, և միայն գործողությունը սեղմելուց հետո։" },
      { q: "Ո՞ր լեզուներն է կարդում։", a: "Հայերեն, անգլերեն և ռուսերեն։ Հայերենի ճանաչումը բետա է։" },
      { q: "Ինչո՞ւ է AI-ի օրական սահման։", a: "AI-ն բոլորի համար անվճար է, ուստի յուրաքանչյուր այցելու ունի արդար օրական չափաբաժին։ Մնացորդը ցուցադրվում է կողային վահանակում։" },
      { q: "Ո՞ր դիտարկիչներում է աշխատում։", a: "Google Chrome և Chrome ընդլայնումներ աջակցող այլ Chromium դիտարկիչներ։" },
    ],
    ctaTitle: "Նախընտրո՞ւմ եք կայքը",
    ctaText: "Այնտեղ ամեն ինչ աշխատում է առցանց՝ ձեր բրաուզերում, տեղադրում պետք չէ։",
    ctaButton: "Բացել գործիքները",
  },
  ru: {
    metaTitle: "SmartFileTools для Chrome: бесплатные OCR, PDF и ИИ",
    metaDescription: "Бесплатное расширение Chrome с боковой панелью: конвертация PDF и картинок, ИИ для текста, текст со скриншотов (армянский, английский, русский).",
    title: "SmartFileTools для Chrome",
    answer: "Расширение SmartFileTools для Chrome — бесплатная боковая панель, которая конвертирует PDF и картинки на вашем устройстве, переводит и улучшает текст с ИИ и извлекает текст из изображений и скриншотов, включая армянский.",
    lead: "Инструменты для файлов рядом с любой страницей, без перехода на сайт.",
    addToChrome: "Добавить в Chrome",
    sections: [
      {
        h: "Что умеет",
        bullets: [
          "Конвертируйте файлы в боковой панели: сжатие, объединение, разделение и поворот PDF, PDF в Word, текст, JPG или PNG, картинки в PDF. Файлы остаются на вашем устройстве.",
          "ИИ для любого текста: перевести, улучшить, сократить, переписать, объяснить, выделить главное, очеловечить, проверить, писал ли это ИИ, или задать вопрос.",
          "Нажмите правой кнопкой на картинку или Alt+Shift+S и выделите область экрана, чтобы получить текст на армянском, английском или русском.",
          "Выделите текст на странице, нажмите правую кнопку и отправьте его сразу во вкладку ИИ.",
          "Сохранение страницы в PDF.",
        ],
      },
      {
        h: "Приватность и разрешения",
        paras: ["OCR работает внутри расширения со встроенными языковыми данными. Текст для ИИ отправляется на smartfiletools.app только после нажатия на действие, и мы его не храним. Расширение не просит доступ ко всем сайтам и к истории просмотров: оно работает только на странице, где вы совершили действие, после вашего клика."],
        bullets: ["Разрешения: боковая панель, контекстное меню, активная вкладка, скрипты и хранилище, а также адрес smartfiletools.app.", "Интерфейс на английском, армянском и русском, светлая и тёмная темы, управление с клавиатуры."],
        note: "Распознавание армянского в бета-версии: проверяйте результат, особенно букву «և».",
      },
      {
        h: "Как пользоваться",
        paras: ["Добавьте расширение в Chrome, закрепите значок и нажмите «Открыть боковую панель». Перетащите файл в панель или нажмите правой кнопкой на картинку или выделенный текст на любой странице."],
      },
    ],
    faqTitle: "Вопросы",
    faqs: [
      { q: "Расширение бесплатное?", a: "Да. Оно бесплатное, без регистрации и водяных знаков." },
      { q: "Мои изображения загружаются?", a: "Нет. Текст на изображениях распознаётся на вашем устройстве. Отправляется только выделенный вами текст для ИИ и только после нажатия на действие." },
      { q: "Какие языки оно читает?", a: "Армянский, английский и русский. Распознавание армянского в бета-версии." },
      { q: "Почему у ИИ есть дневной лимит?", a: "ИИ бесплатен для всех, поэтому у каждого посетителя есть справедливый дневной лимит. Остаток показан в боковой панели." },
      { q: "В каких браузерах работает?", a: "Google Chrome и другие браузеры на Chromium с поддержкой расширений Chrome." },
    ],
    ctaTitle: "Больше нравится сайт?",
    ctaText: "Там всё работает онлайн, прямо в браузере, установка не нужна.",
    ctaButton: "Открыть инструменты",
  },
};

/** The short introduction on the home page and the picture of the side panel. */
export const EXTENSION_PROMO: Record<Locale, { eyebrow: string; title: string; text: string; points: string[]; more: string; tabs: string[]; drop: string; actions: string[] }> = {
  en: {
    eyebrow: "Chrome extension",
    title: "All your file tools, beside any page",
    text: "Convert files, use AI and read text from your screen in Chrome's side panel, without leaving what you're doing.",
    points: ["PDF and image tools that run on your device", "Translate, improve and summarize any text with AI", "Screenshot to text in Armenian, English and Russian"],
    more: "Learn more",
    tabs: ["Convert", "AI", "Scan"],
    drop: "Drop your files here",
    actions: ["Merge PDF", "Compress", "PDF to Word"],
  },
  hy: {
    eyebrow: "Chrome ընդլայնում",
    title: "Բոլոր գործիքները՝ ցանկացած էջի կողքին",
    text: "Փոխարկեք ֆայլեր, օգտագործեք AI և կարդացեք տեքստը էկրանից Chrome-ի կողային վահանակում՝ առանց ընդհատելու ձեր գործը։",
    points: ["PDF և նկարների գործիքներ, որոնք աշխատում են ձեր սարքում", "Թարգմանեք, լավացրեք և համառոտեք ցանկացած տեքստ AI-ով", "Սքրինշոթից տեքստ՝ հայերեն, անգլերեն և ռուսերեն"],
    more: "Իմանալ ավելին",
    tabs: ["Ֆայլեր", "AI", "Սկան"],
    drop: "Գցեք ֆայլերն այստեղ",
    actions: ["Միավորել", "Սեղմել", "PDF → Word"],
  },
  ru: {
    eyebrow: "Расширение для Chrome",
    title: "Все инструменты рядом с любой страницей",
    text: "Конвертируйте файлы, пользуйтесь ИИ и читайте текст с экрана в боковой панели Chrome, не отрываясь от дел.",
    points: ["Инструменты для PDF и картинок, работающие на вашем устройстве", "Перевод, улучшение и краткий пересказ любого текста с ИИ", "Текст со скриншота на армянском, английском и русском"],
    more: "Подробнее",
    tabs: ["Файлы", "ИИ", "Скан"],
    drop: "Перетащите файлы сюда",
    actions: ["Объединить", "Сжать", "PDF в Word"],
  },
};
