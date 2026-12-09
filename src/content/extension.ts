import type { Locale } from "@/i18n/config";
import type { ContentSection } from "@/components/marketing/content-page";

export interface ExtensionCopy {
  metaTitle: string;
  metaDescription: string;
  title: string;
  answer: string;
  lead: string;
  addToChrome: string;
  comingSoon: string;
  comingSoonNote: string;
  screenshotAlt: string;
  screenshotNote: string;
  sections: ContentSection[];
  faqTitle: string;
  faqs: { q: string; a: string }[];
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
}

export const EXTENSION: Record<Locale, ExtensionCopy> = {
  en: {
    metaTitle: "SmartFileTools Chrome extension: free OCR, PDF and AI tools",
    metaDescription: "Free Chrome extension: right-click any image to extract text (Armenian, English, Russian), screenshot an area to read it, translate or improve text with AI, save pages as PDF.",
    title: "SmartFileTools for Chrome",
    answer: "The SmartFileTools Chrome extension is a free browser add-on that extracts text from any image on the page (including Armenian), translates or improves selected text with AI, saves the page as PDF and opens free PDF tools.",
    lead: "It brings the best of smartfiletools.app into the browser with the smallest set of permissions it needs.",
    addToChrome: "Add to Chrome",
    comingSoon: "Coming soon to the Chrome Web Store",
    comingSoonNote: "The extension is in review. This button will link to the store page as soon as it is approved.",
    screenshotAlt: "Screenshot of the extension reading text from an image",
    screenshotNote: "Screenshot or short GIF coming soon.",
    sections: [
      {
        h: "What it does",
        bullets: [
          "Right-click an image to extract its text. Armenian, English and Russian are read on your device, and the image is never uploaded.",
          "Screenshot an area (Alt+Shift+S) and read text from videos, slides or images you can't select.",
          "Select text, right-click, and translate, improve, rewrite, summarize or explain it with AI.",
          "Save the current page as PDF through the browser's own print window.",
          "Search the toolbar popup and open PDF to Word, Compress PDF, Merge PDF, Armenian OCR, CV Builder and more.",
        ],
      },
      {
        h: "Privacy and permissions",
        paras: [
          "OCR runs inside the extension with bundled language data. AI text is sent to smartfiletools.app only after you press Run, and we don't store it. The extension doesn't ask for access to all websites or to your browsing history: it works only on the page you act on, after your click.",
        ],
        bullets: ["Permissions: context menus, active tab, scripting and storage, plus the smartfiletools.app address.", "Interface in English, Armenian and Russian, with light and dark themes and keyboard navigation."],
        note: "Armenian recognition is in beta: please review the result, especially the letter «և».",
      },
      {
        h: "How to use it",
        paras: ["Install the extension, pin its icon, then right-click an image. The first read takes a few seconds while the text reader starts. Choose the language in the result window if the automatic mode is not accurate enough."],
      },
    ],
    faqTitle: "Questions",
    faqs: [
      { q: "Is the extension free?", a: "Yes. It is free, with no sign-up and no watermark." },
      { q: "Are my images uploaded?", a: "No. Text in images is recognised on your device. Only text you select for AI is sent, and only when you press Run." },
      { q: "Which languages can it read?", a: "Armenian, English and Russian. Armenian recognition is in beta." },
      { q: "Why is there a daily limit on AI?", a: "AI is free for everyone, so each visitor has a fair daily allowance. The number left is shown in the result window." },
      { q: "Which browsers does it work in?", a: "Google Chrome and other Chromium-based browsers that support Chrome extensions. TODO: verify in Edge and Brave before claiming support." },
    ],
    ctaTitle: "Prefer the website?",
    ctaText: "Everything works there too, with no install.",
    ctaButton: "Open the tools",
  },
  hy: {
    metaTitle: "SmartFileTools Chrome ընդլայնում՝ անվճար OCR, PDF և AI գործիքներ",
    metaDescription: "Անվճար Chrome ընդլայնում՝ աջ սեղմեք նկարի վրա և ստացեք տեքստը (հայերեն, անգլերեն, ռուսերեն), էկրանի հատվածի ճանաչում, տեքստի թարգմանություն և լավացում AI-ով, էջը՝ PDF։",
    title: "SmartFileTools Chrome-ի համար",
    answer: "SmartFileTools Chrome ընդլայնումը անվճար հավելում է, որը էջի ցանկացած նկարից հանում է տեքստը (այդ թվում՝ հայերեն), ընտրված տեքստը թարգմանում կամ լավացնում է AI-ով, էջը պահում է որպես PDF և բացում է անվճար PDF գործիքները։",
    lead: "Այն smartfiletools.app-ի լավագույն հնարավորությունները բերում է դիտարկիչ՝ ամենաքիչ թույլտվություններով։",
    addToChrome: "Ավելացնել Chrome-ում",
    comingSoon: "Շուտով՝ Chrome Web Store-ում",
    comingSoonNote: "Ընդլայնումը ստուգման փուլում է։ Հաստատվելուն պես այս կոճակը կտանի խանութի էջ։",
    screenshotAlt: "Ընդլայնումը կարդում է տեքստը նկարից",
    screenshotNote: "Սքրինշոթը կամ կարճ GIF-ը շուտով կավելանա։",
    sections: [
      {
        h: "Ինչ է անում",
        bullets: [
          "Աջ սեղմեք նկարի վրա՝ տեքստը հանելու համար։ Հայերենը, անգլերենը և ռուսերենը կարդացվում են ձեր սարքում, նկարը երբեք չի վերբեռնվում։",
          "Էկրանի հատվածի սքրինշոթ (Alt+Shift+S)՝ տեսանյութից, սլայդից կամ չընտրվող նկարից տեքստ ստանալու համար։",
          "Ընտրեք տեքստը, սեղմեք աջ կոճակով և թարգմանեք, լավացրեք, վերաշարադրեք, համառոտեք կամ բացատրեք AI-ով։",
          "Պահեք ընթացիկ էջը որպես PDF՝ դիտարկչի սեփական տպման պատուհանով։",
          "Որոնեք գործիքագոտու պատուհանում և բացեք PDF → Word, PDF սեղմում, PDF միավորում, հայերեն OCR, CV ստեղծող և այլն։",
        ],
      },
      {
        h: "Գաղտնիություն և թույլտվություններ",
        paras: ["OCR-ը աշխատում է ընդլայնման ներսում՝ ներկառուցված լեզվային տվյալներով։ AI-ի տեքստը smartfiletools.app է ուղարկվում միայն «Գործարկել» սեղմելուց հետո, և մենք այն չենք պահում։ Ընդլայնումը չի պահանջում հասանելիություն բոլոր կայքերին կամ ձեր դիտման պատմությանը․ այն աշխատում է միայն այն էջում, որտեղ դուք եք գործողություն անում՝ ձեր սեղմումից հետո։"],
        bullets: ["Թույլտվություններ՝ համատեքստային մենյու, ակտիվ էջ, սկրիպտներ և պահոց, ինչպես նաև smartfiletools.app հասցեն։", "Ինտերֆեյս՝ հայերեն, անգլերեն և ռուսերեն, լուսավոր և մութ թեմաներ, ստեղնաշարով կառավարում։"],
        note: "Հայերենի ճանաչումը բետա է. ստուգեք արդյունքը, հատկապես «և» տառը։",
      },
      {
        h: "Ինչպես օգտագործել",
        paras: ["Տեղադրեք ընդլայնումը, ամրացրեք պատկերակը և աջ սեղմեք նկարի վրա։ Առաջին ընթերցումը մի քանի վայրկյան է տևում՝ մինչև տեքստի ճանաչումը բեռնվի։ Եթե ավտոմատ ռեժիմը ճշգրիտ չէ, արդյունքի պատուհանում ընտրեք լեզուն։"],
      },
    ],
    faqTitle: "Հարցեր",
    faqs: [
      { q: "Ընդլայնումն անվճա՞ր է։", a: "Այո։ Անվճար է՝ առանց գրանցման և ջրանշանի։" },
      { q: "Նկարներս վերբեռնվո՞ւմ են։", a: "Ոչ։ Նկարների տեքստը ճանաչվում է ձեր սարքում։ Ուղարկվում է միայն AI-ի համար ընտրած տեքստը, և միայն «Գործարկել» սեղմելուց հետո։" },
      { q: "Ո՞ր լեզուներն է կարդում։", a: "Հայերեն, անգլերեն և ռուսերեն։ Հայերենի ճանաչումը բետա է։" },
      { q: "Ինչո՞ւ է AI-ի օրական սահման։", a: "AI-ն բոլորի համար անվճար է, ուստի յուրաքանչյուր այցելու ունի արդար օրական չափաբաժին։ Մնացորդը ցուցադրվում է արդյունքի պատուհանում։" },
      { q: "Ո՞ր դիտարկիչներում է աշխատում։", a: "Google Chrome և Chrome ընդլայնումներ աջակցող այլ Chromium դիտարկիչներ։ TODO: verify Edge-ում և Brave-ում՝ նախքան աջակցություն հայտարարելը։" },
    ],
    ctaTitle: "Նախընտրո՞ւմ եք կայքը",
    ctaText: "Այնտեղ ամեն ինչ աշխատում է առանց տեղադրման։",
    ctaButton: "Բացել գործիքները",
  },
  ru: {
    metaTitle: "Расширение SmartFileTools для Chrome: бесплатные OCR, PDF и ИИ",
    metaDescription: "Бесплатное расширение для Chrome: правый клик по картинке извлекает текст (армянский, английский, русский), скриншот области, перевод и улучшение текста с ИИ, страница в PDF.",
    title: "SmartFileTools для Chrome",
    answer: "Расширение SmartFileTools для Chrome — бесплатное дополнение, которое извлекает текст из любого изображения на странице (включая армянский), переводит и улучшает выделенный текст с ИИ, сохраняет страницу в PDF и открывает бесплатные PDF-инструменты.",
    lead: "Оно приносит лучшее из smartfiletools.app в браузер с минимально необходимыми разрешениями.",
    addToChrome: "Добавить в Chrome",
    comingSoon: "Скоро в Chrome Web Store",
    comingSoonNote: "Расширение на проверке. Как только его одобрят, эта кнопка будет вести в магазин.",
    screenshotAlt: "Расширение читает текст с изображения",
    screenshotNote: "Скриншот или короткий GIF скоро появится.",
    sections: [
      {
        h: "Что умеет",
        bullets: [
          "Правый клик по изображению извлекает текст. Армянский, английский и русский читаются на вашем устройстве, изображение не загружается.",
          "Скриншот области (Alt+Shift+S): текст из видео, слайдов и картинок, которые нельзя выделить.",
          "Выделите текст, нажмите правую кнопку и переведите, улучшите, перепишите, сократите или объясните его с ИИ.",
          "Сохранение страницы в PDF через собственное окно печати браузера.",
          "Поиск в окне расширения и быстрый переход к PDF в Word, сжатию и объединению PDF, OCR армянского, конструктору резюме и другому.",
        ],
      },
      {
        h: "Приватность и разрешения",
        paras: ["OCR работает внутри расширения со встроенными языковыми данными. Текст для ИИ отправляется на smartfiletools.app только после нажатия «Запустить», и мы его не храним. Расширение не просит доступ ко всем сайтам и к истории просмотров: оно работает только на странице, где вы совершили действие, после вашего клика."],
        bullets: ["Разрешения: контекстное меню, активная вкладка, скрипты и хранилище, а также адрес smartfiletools.app.", "Интерфейс на английском, армянском и русском, светлая и тёмная темы, управление с клавиатуры."],
        note: "Распознавание армянского в бета-версии: проверяйте результат, особенно букву «և».",
      },
      {
        h: "Как пользоваться",
        paras: ["Установите расширение, закрепите значок и нажмите правой кнопкой на изображение. Первое чтение занимает несколько секунд, пока запускается распознавание. Если автоматический режим неточен, выберите язык в окне результата."],
      },
    ],
    faqTitle: "Вопросы",
    faqs: [
      { q: "Расширение бесплатное?", a: "Да. Оно бесплатное, без регистрации и водяных знаков." },
      { q: "Мои изображения загружаются?", a: "Нет. Текст на изображениях распознаётся на вашем устройстве. Отправляется только выделенный вами текст для ИИ и только после нажатия «Запустить»." },
      { q: "Какие языки оно читает?", a: "Армянский, английский и русский. Распознавание армянского в бета-версии." },
      { q: "Почему у ИИ есть дневной лимит?", a: "ИИ бесплатен для всех, поэтому у каждого посетителя есть справедливый дневной лимит. Остаток показан в окне результата." },
      { q: "В каких браузерах работает?", a: "Google Chrome и другие браузеры на Chromium с поддержкой расширений Chrome. TODO: verify в Edge и Brave перед заявлением о поддержке." },
    ],
    ctaTitle: "Больше нравится сайт?",
    ctaText: "Там всё работает и без установки.",
    ctaButton: "Открыть инструменты",
  },
};
