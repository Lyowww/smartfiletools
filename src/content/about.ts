import type { Locale } from "@/i18n/config";
import type { ContentSection } from "@/components/marketing/content-page";

export interface AboutCopy {
  metaTitle: string;
  metaDescription: string;
  title: string;
  answer: string;
  sections: ContentSection[];
  contactH: string;
  contactEmail: string;
  contactNoEmail: string;
  faqTitle: string;
  faqs: { q: string; a: string }[];
}

// TODO (author): personalise the "Why" paragraph with your own story. It currently states only what the product itself shows.
export const ABOUT: Record<Locale, AboutCopy> = {
  en: {
    metaTitle: "About SmartFileTools: who built it and why",
    metaDescription: "SmartFileTools is a free set of PDF, OCR, CV and AI tools built by Lyova Hovhannisyan in Yerevan, Armenia. What is free and how files are handled.",
    title: "About SmartFileTools",
    answer: "SmartFileTools is a free website of PDF, file conversion, OCR (including Armenian), CV and AI tools, built and maintained by Lyova Hovhannisyan in Yerevan, Armenia.",
    sections: [
      { h: "Who built it", paras: ["SmartFileTools is an independent project created by Lyova Hovhannisyan, a developer based in Yerevan, Armenia. The site is available in English, Armenian and Russian."] },
      { h: "Why it exists", paras: ["The aim is simple: anyone should be able to work with PDFs, documents and Armenian text for free, in their own language, without installing software or handing their files to a server. That is why most tools run inside the browser, and why Armenian text recognition is a feature of its own."] },
      {
        h: "What is free",
        bullets: [
          "All tools: PDF tools, the file converter, OCR, the CV builder and the study tool. No sign-up and no watermark.",
          "AI features are free with fair daily limits that reset at 00:00 UTC.",
          "A free API with a self-serve key, and a free Chrome extension.",
          "A paid plan (Pro) is planned but is not available yet.",
        ],
      },
      { h: "How files are handled", paras: ["PDF tools, converters, OCR and the CV builder run in your browser, so your files are not uploaded to our servers. AI tools send only what you submit, including images when you use AI reading or the study tool. Read the full details on the privacy page."] },
    ],
    contactH: "Contact",
    contactEmail: "Write to us at {email}.",
    contactNoEmail: "A contact address will be published here soon.",
    faqTitle: "Questions",
    faqs: [
      { q: "Who is behind SmartFileTools?", a: "SmartFileTools is built and maintained by Lyova Hovhannisyan in Yerevan, Armenia." },
      { q: "Is SmartFileTools really free?", a: "Yes. All tools are free to use with no sign-up and no watermark. AI features have fair daily limits." },
      { q: "Do you store my files?", a: "The browser tools never upload your files. Files sent to the developer API are processed in memory and not saved. Signed-in users can optionally save documents to a private cloud folder." },
      { q: "Which languages does the site support?", a: "English, Armenian and Russian." },
    ],
  },
  hy: {
    metaTitle: "SmartFileTools-ի մասին՝ ով է ստեղծել և ինչու",
    metaDescription: "SmartFileTools-ը PDF, OCR, CV և AI անվճար գործիքների փաթեթ է, որը Երևանում ստեղծել է Լյովա Հովհաննիսյանը։ Ինչն է անվճար և ինչպես են մշակվում ֆայլերը։",
    title: "SmartFileTools-ի մասին",
    answer: "SmartFileTools-ը PDF, ֆայլերի փոխարկման, OCR (այդ թվում՝ հայերեն), CV և AI անվճար գործիքների կայք է, որը Երևանում ստեղծել և պահպանում է Լյովա Հովհաննիսյանը։",
    sections: [
      { h: "Ով է ստեղծել", paras: ["SmartFileTools-ը անկախ նախագիծ է, որը ստեղծել է Երևանում բնակվող ծրագրավորող Լյովա Հովհաննիսյանը։ Կայքը հասանելի է հայերեն, անգլերեն և ռուսերեն։"] },
      { h: "Ինչու է այն գոյություն ունի", paras: ["Նպատակը պարզ է՝ յուրաքանչյուրը պետք է կարողանա անվճար աշխատել PDF-ների, փաստաթղթերի և հայերեն տեքստի հետ՝ իր լեզվով, առանց ծրագիր տեղադրելու և առանց ֆայլերը սերվերին հանձնելու։ Այդ պատճառով գործիքների մեծ մասը աշխատում է բրաուզերում, իսկ հայերեն տեքստի ճանաչումը առանձին հնարավորություն է։"] },
      {
        h: "Ինչն է անվճար",
        bullets: [
          "Բոլոր գործիքները՝ PDF գործիքներ, ֆայլերի փոխարկիչ, OCR, CV ստեղծող և ուսումնական գործիք։ Առանց գրանցման և ջրանշանի։",
          "AI հնարավորությունները անվճար են՝ արդար օրական սահմանաչափերով, որոնք թարմացվում են 00:00 UTC-ին։",
          "Անվճար API՝ ինքնուրույն ստացվող բանալիով, և անվճար Chrome ընդլայնում։",
          "Վճարովի փաթեթ (Pro) նախատեսված է, բայց դեռ հասանելի չէ։",
        ],
      },
      { h: "Ինչպես են մշակվում ֆայլերը", paras: ["PDF գործիքները, փոխարկիչները, OCR-ը և CV ստեղծողը աշխատում են ձեր բրաուզերում, ուստի ձեր ֆայլերը մեր սերվերներ չեն վերբեռնվում։ AI գործիքներն ուղարկում են միայն ձեր ներկայացրածը, ներառյալ նկարները՝ AI ընթերցման և ուսումնական գործիքի դեպքում։ Մանրամասները՝ գաղտնիության էջում։"] },
    ],
    contactH: "Կապ",
    contactEmail: "Գրեք մեզ՝ {email}։",
    contactNoEmail: "Կապի հասցեն շուտով կհրապարակվի այստեղ։",
    faqTitle: "Հարցեր",
    faqs: [
      { q: "Ո՞վ է կանգնած SmartFileTools-ի հետևում։", a: "SmartFileTools-ը ստեղծել և պահպանում է Լյովա Հովհաննիսյանը Երևանում։" },
      { q: "SmartFileTools-ն իսկապե՞ս անվճար է։", a: "Այո։ Բոլոր գործիքներն անվճար են՝ առանց գրանցման և ջրանշանի։ AI հնարավորություններն ունեն արդար օրական սահմանաչափեր։" },
      { q: "Ֆայլերս պահո՞ւմ եք։", a: "Բրաուզերի գործիքները ձեր ֆայլերը երբեք չեն վերբեռնում։ Ծրագրավորողների API-ին ուղարկված ֆայլերը մշակվում են հիշողության մեջ և չեն պահվում։ Մուտք գործած օգտատերերը կարող են ցանկության դեպքում փաստաթղթեր պահել անձնական ամպային պանակում։" },
      { q: "Ո՞ր լեզուներն են աջակցվում։", a: "Հայերեն, անգլերեն և ռուսերեն։" },
    ],
  },
  ru: {
    metaTitle: "О SmartFileTools: кто создал и зачем",
    metaDescription: "SmartFileTools: бесплатный набор инструментов для PDF, OCR, резюме и ИИ, созданный Лёвой Оганесяном в Ереване. Что бесплатно и как обрабатываются файлы.",
    title: "О проекте SmartFileTools",
    answer: "SmartFileTools — бесплатный сайт с инструментами для PDF, конвертации файлов, OCR (включая армянский), резюме и ИИ, который создаёт и поддерживает Лёва Оганесян в Ереване, Армения.",
    sections: [
      { h: "Кто создал", paras: ["SmartFileTools — независимый проект разработчика Лёвы Оганесяна (Lyova Hovhannisyan) из Еревана, Армения. Сайт доступен на английском, армянском и русском."] },
      { h: "Зачем это нужно", paras: ["Цель проста: каждый должен иметь возможность бесплатно работать с PDF, документами и армянским текстом на своём языке, не устанавливая программы и не передавая файлы на сервер. Поэтому большинство инструментов работает прямо в браузере, а распознавание армянского — отдельная функция."] },
      {
        h: "Что бесплатно",
        bullets: [
          "Все инструменты: PDF, конвертер файлов, OCR, конструктор резюме и помощник для учёбы. Без регистрации и водяных знаков.",
          "Функции ИИ бесплатны с честными дневными лимитами, которые обновляются в 00:00 UTC.",
          "Бесплатный API с самостоятельным получением ключа и бесплатное расширение для Chrome.",
          "Платный тариф (Pro) планируется, но пока недоступен.",
        ],
      },
      { h: "Как обрабатываются файлы", paras: ["PDF-инструменты, конвертеры, OCR и конструктор резюме работают в вашем браузере, поэтому файлы не загружаются на наши серверы. Инструменты ИИ отправляют только переданное вами, включая изображения при ИИ-распознавании и в учебном инструменте. Подробности — на странице о приватности."] },
    ],
    contactH: "Контакты",
    contactEmail: "Напишите нам: {email}.",
    contactNoEmail: "Адрес для связи скоро появится здесь.",
    faqTitle: "Вопросы",
    faqs: [
      { q: "Кто стоит за SmartFileTools?", a: "SmartFileTools создаёт и поддерживает Лёва Оганесян в Ереване, Армения." },
      { q: "SmartFileTools действительно бесплатный?", a: "Да. Все инструменты бесплатны, без регистрации и водяных знаков. У функций ИИ есть честные дневные лимиты." },
      { q: "Вы храните мои файлы?", a: "Браузерные инструменты никогда не загружают файлы. Файлы, отправленные в API для разработчиков, обрабатываются в памяти и не сохраняются. Вошедшие пользователи могут по желанию сохранять документы в личном облачном хранилище." },
      { q: "Какие языки поддерживает сайт?", a: "Английский, армянский и русский." },
    ],
  },
};
