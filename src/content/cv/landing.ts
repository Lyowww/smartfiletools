/**
 * Copy of the CV landing pages. Every claim here matches the code: template count and AI limits are read from it,
 * export formats are those in lib/cv/export.ts, privacy matches the notes shown inside the builder.
 *
 * TODO: native review (Armenian): /hy/cv-builder
 * TODO: native review (Russian): /ru/cv-builder
 */
import type { Locale } from "@/i18n/config";
import { TEMPLATES } from "@/lib/cv/templates";
import { PLAN_ENTITLEMENTS } from "@/lib/plans/entitlements";

const N = TEMPLATES.length;
const ANON = PLAN_ENTITLEMENTS.anonymous.aiRequestsPerDay;
const FREE = PLAN_ENTITLEMENTS.free.aiRequestsPerDay;

export interface Landing {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  cta: string;
  examplesCta: string;
  sections: { h: string; paras?: string[]; bullets?: string[] }[];
  stepsTitle: string;
  steps: { title: string; body: string }[];
  builderTitle: string;
  faqs: { q: string; a: string }[];
}

const hy: Landing = {
  metaTitle: "Անվճար CV կազմող հայերենով՝ AI օգնությամբ",
  metaDescription: `CV կազմեք հայերենով՝ անվճար և առանց գրանցման։ ${N} ձևանմուշ, AI վերաշարադրում և թարգմանություն, ներբեռնում PDF կամ Word ձևաչափով։`,
  h1: "Անվճար CV կազմող հայերենով՝ AI-ի օգնությամբ",
  lead: `SmartFileTools CV Studio-ն բրաուզերում աշխատող առցանց ծառայություն է, որով կարող եք ռեզյումե ստեղծել անվճար՝ հայերեն, ռուսերեն կամ անգլերեն։ Գրանցվել պետք չէ, ջրանշան չկա, իսկ բոլոր ${N} ձևանմուշները հասանելի են անմիջապես։`,
  cta: "Ստեղծել CV",
  examplesCta: "Տեսնել CV-ի օրինակներ",
  sections: [
    {
      h: "Ի՞նչ է անում այս CV կազմողը",
      paras: [
        "Դուք լրացնում եք պարզ դաշտեր՝ անուն, կոնտակտներ, աշխատանքային փորձ, կրթություն, հմտություններ և լեզուներ, իսկ ծառայությունը դրանք վերածում է կոկիկ A4 էջի։ Աջ կողմում անընդհատ տեսնում եք, թե ինչ տեսք կունենա պատրաստի փաստաթուղթը։",
        "Բաժինների վերնագրերը («Աշխատանքային փորձ», «Կրթություն», «Հմտություններ») ինքնաշխատ գրվում են ընտրված լեզվով։ Հայերեն տառերը ճիշտ են պատկերվում ինչպես էկրանին, այնպես էլ ներբեռնված PDF-ում։",
        "Եթե արդեն ունեք հին ռեզյումե, կարող եք վերբեռնել PDF, Word, տեքստային ֆայլ կամ լուսանկար, և դաշտերը կլրացվեն դրա տվյալներով։ Ֆայլը կարելի է կարդալ միայն ձեր սարքում կամ AI-ի օգնությամբ՝ ձեր ընտրությամբ։",
      ],
    },
    {
      h: "Ո՞ւմ համար է",
      bullets: [
        "Ուսանողներ և շրջանավարտներ, որոնք գրում են իրենց առաջին CV-ն. կան ձևանմուշներ, որտեղ կրթությունն առաջինն է։",
        "Հայաստանում աշխատանք փնտրողներ, որոնց անհրաժեշտ է նույն ռեզյումեն հայերեն, ռուսերեն և անգլերեն։",
        "Հայաստան վերադարձած կամ տեղափոխված մասնագետներ, որոնք ուզում են օտարալեզու CV-ն դարձնել հայերեն։",
        "ՏՏ ոլորտի մասնագետներ. պարզ միասյունակ ձևանմուշները լավ են կարդացվում թեկնածուների ընտրության (ATS) համակարգերում։",
      ],
    },
    {
      h: "Հնարավորություններ",
      bullets: [
        `${N} ձևանմուշ՝ դասականից մինչև երկսյունակ, գույնի, տառատեսակի և լուսանկարի ընտրությամբ։`,
        "CV-ի երեք լեզու՝ հայերեն, ռուսերեն և անգլերեն։",
        "AI օգնական, որը ձեր խնդրանքով վերաշարադրում է տեքստը, ուղղում սխալները կամ թարգմանում ամբողջ CV-ն։",
        "CV-ի համապատասխանեցում կոնկրետ հայտարարությանը. տեղադրեք աշխատանքի նկարագրությունը և ստացեք առաջարկներ։",
        "Ստուգում, թե ինչպես է CV-ն կարդում թեկնածուների ընտրության ծրագիրը։",
        "Ներբեռնում PDF, Word (.docx), PNG, JPG կամ TXT ձևաչափով։",
        "Աշխատում է հեռախոսի, պլանշետի և համակարգչի բրաուզերում։",
      ],
    },
    {
      h: "Ազնվորեն սահմանափակումների մասին",
      bullets: [
        `CV կազմողը և բոլոր ձևանմուշներն անվճար են, բայց AI-ի օգտագործումն ունի օրական սահման՝ ${ANON} հարցում առանց հաշվի և ${FREE}՝ անվճար հաշվով։`,
        "AI-ը կարող է սխալվել, հատկապես հայերենում, անուններում և մասնագիտական տերմիններում։ Ուղարկելուց առաջ անպայման վերընթերցեք։",
        "Սա աշխատանքի կայք չէ. այն օգնում է պատրաստել փաստաթուղթը, իսկ դիմումը ուղարկում եք դուք՝ գործատուին կամ աշխատանքի հայտարարությունների կայքի միջոցով։",
        "CV-ի ներքևում լռելյայն կա փոքրիկ «Ստեղծված է SmartFileTools-ով» տողը։ Այն ջրանշան չէ և անջատվում է մեկ նշումով։",
      ],
    },
  ],
  stepsTitle: "Ինչպես ստեղծել CV 3 քայլով",
  steps: [
    { title: "Ընտրեք ձևանմուշ և լեզու", body: "Ընտրեք ձեզ դուր եկած ձևավորումը և CV-ի լեզուն՝ ՀԱՅ, РУС կամ EN։" },
    { title: "Լրացրեք տվյալները", body: "Գրեք ձեր փորձը, կրթությունն ու հմտությունները կամ վերբեռնեք հին CV-ն։ Ցանկության դեպքում խնդրեք AI-ին լավացնել տեքստը։" },
    { title: "Ներբեռնեք PDF-ը", body: "Ստուգեք նախադիտումը և ներբեռնեք CV-ն PDF կամ Word ձևաչափով։" },
  ],
  builderTitle: "Ստեղծեք ձեր CV-ն",
  faqs: [
    { q: "Կարո՞ղ եմ CV գրել հայերենով։", a: "Այո։ CV-ի լեզվի փոխարկիչում ընտրեք «ՀԱՅ», և բաժինների վերնագրերը կգրվեն հայերեն։ Ձեր տեքստը կարող եք մուտքագրել հայերեն, և այն ճիշտ կպատկերվի PDF-ում։" },
    { q: "Իսկապե՞ս անվճար է։", a: `Այո, CV կազմողը, բոլոր ${N} ձևանմուշներն ու ներբեռնումը անվճար են։ Միայն AI հարցումներն ունեն օրական սահման՝ ${ANON} առանց հաշվի և ${FREE}՝ անվճար հաշվով։` },
    { q: "Պե՞տք է գրանցվել։", a: "Ոչ։ CV կարող եք ստեղծել և ներբեռնել առանց հաշվի։ Անվճար հաշիվը պետք է միայն, եթե ուզում եք ավելի շատ AI հարցումներ։" },
    { q: "Կա՞ ջրանշան։", a: "Ջրանշան չկա։ Էջի ներքևում լռելյայն ավելացվում է փոքր «Ստեղծված է SmartFileTools-ով» տողը, որը կարող եք անջատել ներբեռնելուց առաջ։" },
    { q: "AI-ը կարո՞ղ է իմ CV-ն թարգմանել հայերեն։", a: "Այո։ AI օգնականին գրեք, օրինակ, «Թարգմանիր իմ CV-ն հայերեն», ապա CV-ի լեզուն դարձրեք «ՀԱՅ»։ Թարգմանությունից հետո ստուգեք անունները, պաշտոններն ու տերմինները։" },
    { q: "Ի՞նչ ձևաչափով CV են ընդունում գործատուները Հայաստանում։", a: "Մեկ պաշտոնական ձևաչափ չկա։ Ամենահարմարը սովորաբար 1–2 էջանոց PDF-ն է, քանի որ այն նույն տեսքն ունի բոլոր սարքերում։ Եթե հայտարարության մեջ նշված է Word ֆայլ կամ կոնկրետ լեզու, հետևեք դրան։" },
    { q: "Իմ տվյալները գաղտնի՞ են։", a: "CV-ն պահվում է ձեր բրաուզերում և մեր սերվեր չի վերբեռնվում։ Բացառությունը AI-ն է. երբ օգտագործում եք AI գործառույթը, CV-ի տեքստը (առանց լուսանկարի) ուղարկվում է երրորդ կողմի անվճար AI ծառայության, որը կարող է այն պահել։" },
    { q: "Կարո՞ղ եմ շարունակել խմբագրել ավելի ուշ։", a: "Այո։ Սևագիրն ինքնաշխատ պահվում է նույն բրաուզերում։ Այլ սարք տեղափոխելու համար ներբեռնեք պահուստային պատճենը և վերականգնեք այնտեղ։" },
  ],
};

const ru: Landing = {
  metaTitle: "Конструктор резюме на армянском с ИИ, бесплатно",
  metaDescription: `Резюме на армянском, русском или английском: бесплатно и без регистрации. ${N} шаблона, переписывание и перевод с ИИ, скачивание в PDF и Word.`,
  h1: "Бесплатный конструктор резюме на армянском, русском и английском с ИИ",
  lead: `SmartFileTools CV Studio — это онлайн-сервис, который работает в браузере и помогает составить резюме на армянском, русском или английском. Регистрация не нужна, водяных знаков нет, а все ${N} шаблона доступны сразу.`,
  cta: "Создать резюме",
  examplesCta: "Посмотреть примеры резюме",
  sections: [
    {
      h: "Что делает этот конструктор резюме",
      paras: [
        "Вы заполняете простые поля: имя, контакты, опыт работы, образование, навыки и языки, а сервис превращает их в аккуратную страницу A4. Рядом всегда виден предпросмотр готового документа.",
        "Названия разделов («Опыт работы», «Образование», «Навыки») автоматически пишутся на выбранном языке. Армянские буквы правильно отображаются и на экране, и в скачанном PDF.",
        "Если у вас уже есть старое резюме, загрузите PDF, Word, текстовый файл или фотографию, и поля заполнятся из него. Файл можно прочитать только на вашем устройстве или с помощью ИИ: выбираете вы.",
      ],
    },
    {
      h: "Кому он пригодится",
      bullets: [
        "Студентам и выпускникам, которые пишут первое резюме: есть шаблоны, где образование стоит на первом месте.",
        "Тем, кто ищет работу в Армении и кому нужно одно и то же резюме на армянском, русском и английском.",
        "Репатриантам и переехавшим в Армению специалистам, которым нужно перевести резюме на армянский.",
        "IT-специалистам: простые одноколоночные шаблоны хорошо читаются системами отбора резюме (ATS).",
      ],
    },
    {
      h: "Возможности",
      bullets: [
        `${N} шаблона: от классических до двухколоночных, с выбором цвета, шрифта и фото.`,
        "Три языка резюме: армянский, русский и английский.",
        "ИИ-помощник по вашей просьбе переписывает текст, исправляет ошибки или переводит всё резюме.",
        "Подгонка под вакансию: вставьте описание вакансии и получите предложения по правкам.",
        "Проверка того, как резюме читает программа отбора кандидатов.",
        "Скачивание в PDF, Word (.docx), PNG, JPG или TXT.",
        "Работает в браузере на телефоне, планшете и компьютере.",
      ],
    },
    {
      h: "Честно об ограничениях",
      bullets: [
        `Конструктор и все шаблоны бесплатны, но у ИИ есть дневной лимит: ${ANON} запроса без аккаунта и ${FREE} с бесплатным аккаунтом.`,
        "ИИ может ошибаться, особенно в армянском языке, именах и профессиональных терминах. Перед отправкой обязательно перечитайте резюме.",
        "Это не сайт вакансий: сервис помогает подготовить документ, а отправляете его работодателю вы сами или через сайт с вакансиями.",
        "Внизу резюме по умолчанию есть маленькая строка «Создано в SmartFileTools». Это не водяной знак, и она отключается одной галочкой.",
      ],
    },
  ],
  stepsTitle: "Как составить резюме за 3 шага",
  steps: [
    { title: "Выберите шаблон и язык", body: "Выберите оформление и язык резюме: ՀԱՅ, РУС или EN." },
    { title: "Заполните данные", body: "Опишите опыт, образование и навыки или загрузите старое резюме. При желании попросите ИИ улучшить текст." },
    { title: "Скачайте PDF", body: "Проверьте предпросмотр и скачайте резюме в PDF или Word." },
  ],
  builderTitle: "Создайте своё резюме",
  faqs: [
    { q: "Можно ли составить резюме на армянском?", a: "Да. В переключателе языка резюме выберите «ՀԱՅ», и названия разделов станут армянскими. Свой текст вы пишете на армянском, и он правильно отображается в PDF." },
    { q: "Это действительно бесплатно?", a: `Да, конструктор, все ${N} шаблона и скачивание бесплатны. Дневной лимит есть только у ИИ-запросов: ${ANON} без аккаунта и ${FREE} с бесплатным аккаунтом.` },
    { q: "Нужно ли регистрироваться?", a: "Нет. Резюме можно создать и скачать без аккаунта. Бесплатный аккаунт нужен, только если вам требуется больше ИИ-запросов." },
    { q: "Есть ли водяной знак?", a: "Водяного знака нет. Внизу страницы по умолчанию добавляется маленькая строка «Создано в SmartFileTools», которую можно отключить перед скачиванием." },
    { q: "Может ли ИИ перевести моё резюме на армянский?", a: "Да. Напишите ИИ-помощнику, например, «Переведи моё резюме на армянский», затем переключите язык резюме на «ՀԱՅ». После перевода проверьте имена, должности и термины." },
    { q: "В каком формате принимают резюме работодатели в Армении?", a: "Единого официального формата нет. Обычно удобнее всего PDF на 1–2 страницы: он одинаково выглядит на любом устройстве. Если в вакансии указан файл Word или конкретный язык, следуйте этому требованию." },
    { q: "Мои данные остаются приватными?", a: "Резюме хранится в вашем браузере и не загружается на наш сервер. Исключение — ИИ: когда вы пользуетесь ИИ-функцией, текст резюме (без фото) отправляется стороннему бесплатному ИИ-провайдеру, который может его сохранить." },
    { q: "Можно ли вернуться и доработать резюме позже?", a: "Да. Черновик автоматически сохраняется в этом же браузере. Чтобы перенести его на другое устройство, скачайте резервную копию и восстановите там." },
  ],
};

const enArmenian: Landing = {
  metaTitle: "Free Armenian CV Builder with AI, No Sign-Up",
  metaDescription: `Armenian CV builder: write your CV in Armenian, Russian or English. ${N} templates, AI translation, PDF and Word download. Free, no sign-up.`,
  h1: "Free Armenian CV Builder with AI — No Sign-Up",
  lead: `SmartFileTools CV Studio is an online, browser-based CV builder that writes CVs in Armenian, as well as Russian and English. You don't need an account, there is no watermark, and all ${N} templates are free.`,
  cta: "Create your CV",
  examplesCta: "See CV examples",
  sections: [
    {
      h: "What the Armenian CV builder does",
      paras: [
        "You fill in simple fields (name, contacts, work experience, education, skills and languages) and the builder lays them out on a clean A4 page. A live preview shows exactly what the finished document will look like.",
        "Switch the CV language to Armenian and the section headings are written in Armenian for you: «Աշխատանքային փորձ» for work experience, «Կրթություն» for education, «Հմտություններ» for skills. Armenian letters display correctly on screen and in the downloaded PDF, which is where many generic builders struggle with missing fonts.",
        "Already have a CV? Upload a PDF, Word file, text file or a photo of it and the fields are filled in from it. You choose whether it is read only on your device or with the help of AI.",
      ],
    },
    {
      h: "Who it is for",
      bullets: [
        "Students and graduates writing a first CV: some templates put education first.",
        "Job seekers in Armenia who need the same CV in Armenian, Russian and English for different employers.",
        "Repatriates and newcomers who have an English or Russian CV and need an Armenian version.",
        "IT professionals: the plain single-column templates are read reliably by applicant tracking systems.",
      ],
    },
    {
      h: "Features",
      bullets: [
        `${N} templates, from classic to two-column designs, with a choice of colour, font and photo.`,
        "CV language in Armenian, Russian or English.",
        "An AI assistant that rewrites text, fixes grammar or translates your whole CV when you ask.",
        "Tailoring to a job: paste the advert and get suggested changes you can accept or undo.",
        "A check of how screening software reads your CV.",
        "Download as PDF, Word (.docx), PNG, JPG or TXT.",
        "Works in the browser on a phone, tablet or computer.",
      ],
    },
    {
      h: "Honest limits",
      bullets: [
        `The builder and every template are free, but AI has a fair daily limit: ${ANON} requests without an account and ${FREE} with a free account.`,
        "AI can make mistakes, especially in Armenian, with names and with specialist terms. Proofread before you send it, ideally with a native speaker.",
        "It is not a job board. It prepares the document; you send it to the employer yourself or through a job site.",
        "A small “Made with SmartFileTools” line sits at the bottom of the CV by default. It is not a watermark, and one checkbox turns it off.",
      ],
    },
  ],
  stepsTitle: "How to make an Armenian CV in 3 steps",
  steps: [
    { title: "Pick a template and language", body: "Choose a design and set the CV language to ՀԱՅ (Armenian), РУС (Russian) or EN." },
    { title: "Add your details", body: "Type your experience, education and skills, or upload an old CV. Ask the AI to polish or translate the text if you like." },
    { title: "Download the PDF", body: "Check the preview and download your CV as a PDF or Word file." },
  ],
  builderTitle: "Create your CV",
  faqs: [
    { q: "Can I write a CV in Armenian?", a: "Yes. Set the CV language switch to ՀԱՅ and the section headings appear in Armenian. Type your own text in Armenian and it displays correctly in the PDF." },
    { q: "Is it really free?", a: `Yes. The builder, all ${N} templates and downloads are free. Only AI requests have a daily limit: ${ANON} without an account and ${FREE} with a free account.` },
    { q: "Do I need to register?", a: "No. You can create and download a CV without an account. A free account is only useful if you want more AI requests." },
    { q: "Is there a watermark?", a: "No watermark. A small “Made with SmartFileTools” line is added at the bottom by default, and you can switch it off before downloading." },
    { q: "Can AI translate my CV into Armenian?", a: "Yes. Tell the AI assistant “Translate my CV into Armenian”, then set the CV language to ՀԱՅ. Check names, job titles and technical terms afterwards." },
    { q: "Which CV format do employers in Armenia accept?", a: "There is no single official format. A one or two page PDF is usually the safest choice because it looks the same on every device. If the job advert asks for a Word file or a specific language, follow the advert." },
    { q: "Is my data private?", a: "Your CV is saved in your own browser and is not uploaded to our server. The exception is AI: when you use an AI feature, the text of your CV (not your photo) is sent to a free third-party AI provider, which may store it." },
    { q: "Can I edit my CV later?", a: "Yes. The draft is saved automatically in the same browser. To move it to another device, download a backup file and restore it there." },
  ],
};

const enGeneral: Landing = {
  metaTitle: `Free CV Builder with AI: ${N} Templates, No Sign-Up`,
  metaDescription: `Free online CV builder with AI help and ${N} templates. Write in English, Armenian or Russian, download PDF or Word. No sign-up, no watermark.`,
  h1: "Free CV Builder with AI and No Sign-Up",
  lead: `SmartFileTools CV Studio is an online, browser-based CV and resume builder with ${N} free templates. Write in English, Armenian or Russian, get AI help with the wording, and download a PDF or Word file without creating an account.`,
  cta: "Create your CV",
  examplesCta: "See CV examples",
  sections: [
    {
      h: "What CV Studio does",
      paras: [
        "You fill in your contacts, work experience, education, skills and languages, and CV Studio lays them out on an A4 page with a live preview. Change the template, accent colour or font at any time without retyping anything.",
        "If you already have a CV, upload it as a PDF, Word file, text file or photo and the fields are filled in for you. Then edit by hand, or tell the AI assistant what to change: shorten the summary, rewrite achievements with action verbs, fix grammar or translate everything.",
        "When you find a job you want, paste the advert. CV Studio shows which words from it your CV already covers and suggests changes you can accept one by one.",
      ],
    },
    {
      h: "Who it is for",
      bullets: [
        "Students and graduates writing a first CV.",
        "Job seekers who want a clean document today without paying or signing up.",
        "People applying in more than one language, for example in Armenia, where adverts come in Armenian, Russian and English.",
        "Developers and other applicants whose CV goes through screening software: use a template marked ATS.",
      ],
    },
    {
      h: "Features",
      bullets: [
        `${N} templates with colour, font and photo options.`,
        "CV language in English, Armenian or Russian.",
        "AI rewriting, grammar fixes and translation.",
        "Job-advert tailoring and an applicant tracking system check.",
        "Download as PDF, Word (.docx), PNG, JPG or TXT. The PDF keeps selectable text.",
        "Works in the browser on any modern phone or computer.",
      ],
    },
    {
      h: "Honest limits",
      bullets: [
        `Building and downloading are free. AI has a daily limit of ${ANON} requests without an account and ${FREE} with a free account.`,
        "AI suggestions can be wrong. Keep only what is true about you and proofread the result.",
        "Your draft lives in this browser. Download a backup if you want it on another device.",
        "A small “Made with SmartFileTools” line is shown at the bottom by default; one checkbox removes it.",
      ],
    },
  ],
  stepsTitle: "How to make a CV in 3 steps",
  steps: [
    { title: "Pick a template", body: "Choose a design and the language of your CV." },
    { title: "Add your details", body: "Type them in or upload your old CV, and let the AI improve the wording if you like." },
    { title: "Download", body: "Check the preview and save your CV as a PDF or Word file." },
  ],
  builderTitle: "Create your CV",
  faqs: [
    { q: "Is this CV builder really free?", a: `Yes. All ${N} templates and all downloads are free. Only AI requests have a daily limit: ${ANON} without an account and ${FREE} with a free account.` },
    { q: "Do I need to register?", a: "No. You can build and download your CV without an account." },
    { q: "Is there a watermark?", a: "No watermark. A small “Made with SmartFileTools” line is on by default and you can switch it off." },
    { q: "Are the templates ATS friendly?", a: "Templates marked ATS use a single column with real text and standard headings, which screening software reads reliably. Colourful two-column designs look good to people but can be parsed less well." },
    { q: "Can I write my CV in Armenian or Russian?", a: "Yes. Switch the CV language and the section headings follow. The AI assistant can translate your text, which you should proofread." },
    { q: "Which file formats can I download?", a: "PDF, Word (.docx), PNG, JPG and plain text." },
    { q: "Is my data private?", a: "Your CV is saved in your browser and is not uploaded to our server. If you use an AI feature, the CV text (not the photo) is sent to a free third-party AI provider, which may store it." },
  ],
};

export type LandingVariant = "general" | "armenian";

/** /en/cv-builder is the general page; /en/armenian-cv-builder, /hy/cv-builder and /ru/cv-builder are about Armenian CVs. */
export function cvLanding(locale: Locale, variant: LandingVariant): Landing {
  if (locale === "hy") return hy;
  if (locale === "ru") return ru;
  return variant === "armenian" ? enArmenian : enGeneral;
}
