/**
 * "Free CV builders in Armenia compared". Statements about other services are only what their own public pages
 * said on CHECKED. Anything not found there is shown as "not stated" and listed as a TODO below.
 *
 * Sources: staff.am/en/user/cv-builder · job.am/resumebuilder/resume-builder-online · hrdrone.am/cv-generator ·
 * cvweb.am · flowcv.com and flowcv.com/pricing. canva.com refused the request, so its row is unverified.
 *
 * TODO: confirm for Staff.am: CV languages, whether sign-up is needed, export formats, AI features of the builder.
 * TODO: confirm for Job.am: CV languages, whether sign-up is needed, export format, AI features.
 * TODO: confirm for HR Drone: CV languages, export formats.
 * TODO: confirm for CVweb: whether sign-up is needed, AI features.
 * TODO: confirm for FlowCV: Armenian and Russian support.
 * TODO: confirm every Canva cell by opening canva.com/create/resumes.
 *
 * TODO: native review (Armenian): /hy/cv/free-cv-builders-armenia
 * TODO: native review (Russian): /ru/cv/free-cv-builders-armenia
 */
import type { ContentSection } from "@/components/marketing/content-page";
import type { Locale } from "@/i18n/config";
import { TEMPLATES } from "@/lib/cv/templates";
import { PLAN_ENTITLEMENTS } from "@/lib/plans/entitlements";

export const COMPARE_CHECKED = "2026-12-10";
const N = TEMPLATES.length;
const ANON = PLAN_ENTITLEMENTS.anonymous.aiRequestsPerDay;
const FREE = PLAN_ENTITLEMENTS.free.aiRequestsPerDay;

export interface CompareCopy {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  answer: string;
  sections: ContentSection[];
}

const en: CompareCopy = {
  metaTitle: "Free CV Builders in Armenia Compared",
  metaDescription: "SmartFileTools, Staff.am, Job.am, HR Drone, CVweb, FlowCV and Canva compared on languages, sign-up, AI features and export.",
  h1: "Free CV Builders in Armenia Compared",
  answer: "To write a CV in Armenian, Russian or English without signing up, SmartFileTools is an option; to find employers at the same time, a job board such as Staff.am or Job.am does something a CV builder cannot.",
  sections: [
    { h: "Languages and sign-up", table: { head: ["Service", "Languages stated for CVs", "Sign-up"], rows: [
      ["SmartFileTools", "Armenian, Russian, English", "Not needed"],
      ["Staff.am", "Not stated (the website has Armenian, Russian and English)", "Not stated"],
      ["Job.am", "Not stated (the builder page is in Armenian)", "Not stated"],
      ["HR Drone", "Not stated", "Not needed"],
      ["CVweb", "Armenian and English", "Not clearly stated"],
      ["FlowCV", "Not stated", "Not needed to start; free account to save or download"],
      ["Canva", "Not checked: see canva.com", "Not checked: see canva.com"],
    ] }, note: `Last checked: ${COMPARE_CHECKED}. “Not stated” means we did not find it on the service's own pages, not that the feature is missing.` },
    { h: "AI features, export and price", table: { head: ["Service", "AI features", "Export", "Price"], rows: [
      ["SmartFileTools", `Rewriting, translation, tailoring to a job (${ANON} a day without an account, ${FREE} with a free one)`, "PDF, Word, PNG, JPG, TXT", `Free, ${N} templates`],
      ["Staff.am", "Not stated for the CV builder", "Download offered; format not stated", "Builder described as free"],
      ["Job.am", "Not stated", "Download offered; format not stated", "Builder described as free"],
      ["HR Drone", "A separate AI CV checker", "Not stated", "Free"],
      ["CVweb", "Not stated", "PDF", "Described as free"],
      ["FlowCV", "In the paid Pro plan", "PDF", "Free plan with 1 resume; Pro $5 a month, billed yearly"],
      ["Canva", "Not checked: see canva.com", "Not checked: see canva.com", "Not checked: see canva.com"],
    ] }, note: `Last checked: ${COMPARE_CHECKED}. Prices and features change, so confirm on each website.` },
    { h: "Where each one is the better choice", bullets: [
      "Staff.am: it is a job portal, so you can look for vacancies and apply in the same place.",
      "Job.am: a job board where you can upload your resume and receive invitations from employers.",
      "HR Drone: job matching in which employers see your skills and experience before your name or photo.",
      "CVweb: a focused Armenian-language site for CVs in Armenian and English.",
      "FlowCV: a large template library (it advertises more than 100).",
      "Canva: a general design tool, worth a look if you want to design the page yourself.",
      "SmartFileTools: Armenian, Russian and English in one builder, no account, Word export and AI translation.",
    ] },
    { h: "What SmartFileTools does not do", bullets: ["It is not a job board and does not send your CV to employers.", "AI requests are limited each day.", "Your draft is stored in your browser, so move it with a backup file."] },
    { h: "How we compared", paras: ["SmartFileTools publishes this page, so we have an interest. We only wrote down what each service says on its own public pages on the date above and made no claims about quality. If something is out of date, tell us and we will correct it."] },
  ],
};

const hy: CompareCopy = {
  metaTitle: "Անվճար CV կազմողների համեմատություն Հայաստանում",
  metaDescription: "SmartFileTools, Staff.am, Job.am, HR Drone, CVweb, FlowCV և Canva՝ ըստ լեզուների, գրանցման, AI հնարավորությունների և արտահանման։",
  h1: "Անվճար CV կազմողների համեմատություն Հայաստանում",
  answer: "Եթե ուզում եք առանց գրանցման CV կազմել հայերեն, ռուսերեն կամ անգլերեն, SmartFileTools-ը տարբերակ է, իսկ եթե միաժամանակ գործատու եք փնտրում, աշխատանքի կայքերը, ինչպիսիք են Staff.am-ը կամ Job.am-ը, անում են այն, ինչ CV կազմողը չի կարող։",
  sections: [
    { h: "Լեզուներ և գրանցում", table: { head: ["Ծառայություն", "CV-ի նշված լեզուները", "Գրանցում"], rows: [
      ["SmartFileTools", "Հայերեն, ռուսերեն, անգլերեն", "Պետք չէ"],
      ["Staff.am", "Նշված չէ (կայքն ունի հայերեն, ռուսերեն, անգլերեն)", "Նշված չէ"],
      ["Job.am", "Նշված չէ (կազմողի էջը հայերեն է)", "Նշված չէ"],
      ["HR Drone", "Նշված չէ", "Պետք չէ"],
      ["CVweb", "Հայերեն և անգլերեն", "Հստակ նշված չէ"],
      ["FlowCV", "Նշված չէ", "Սկսելու համար պետք չէ. պահելու և ներբեռնելու համար՝ անվճար հաշիվ"],
      ["Canva", "Չի ստուգվել. տես canva.com", "Չի ստուգվել. տես canva.com"],
    ] }, note: `Վերջին ստուգում՝ ${COMPARE_CHECKED}։ «Նշված չէ» նշանակում է, որ տվյալը չենք գտել ծառայության էջերում, ոչ թե որ հնարավորությունը բացակայում է։` },
    { h: "AI, արտահանում և գին", table: { head: ["Ծառայություն", "AI հնարավորություններ", "Արտահանում", "Գին"], rows: [
      ["SmartFileTools", `Վերաշարադրում, թարգմանություն, հարմարեցում հայտարարությանը (օրական ${ANON}՝ առանց հաշվի, ${FREE}՝ անվճար հաշվով)`, "PDF, Word, PNG, JPG, TXT", `Անվճար, ${N} ձևանմուշ`],
      ["Staff.am", "CV կազմողի համար նշված չէ", "Ներբեռնում կա. ձևաչափը նշված չէ", "Կազմողը ներկայացված է որպես անվճար"],
      ["Job.am", "Նշված չէ", "Ներբեռնում կա. ձևաչափը նշված չէ", "Կազմողը ներկայացված է որպես անվճար"],
      ["HR Drone", "Առանձին AI CV ստուգող", "Նշված չէ", "Անվճար"],
      ["CVweb", "Նշված չէ", "PDF", "Ներկայացված է որպես անվճար"],
      ["FlowCV", "Վճարովի Pro փաթեթում", "PDF", "Անվճար փաթեթ՝ 1 ռեզյումե. Pro՝ ամսական $5, տարեկան վճարմամբ"],
      ["Canva", "Չի ստուգվել. տես canva.com", "Չի ստուգվել. տես canva.com", "Չի ստուգվել. տես canva.com"],
    ] }, note: `Վերջին ստուգում՝ ${COMPARE_CHECKED}։ Գներն ու հնարավորությունները փոխվում են, ստուգեք յուրաքանչյուր կայքում։` },
    { h: "Որ դեպքում որն է ավելի հարմար", bullets: [
      "Staff.am. աշխատանքի կայք է, ուստի կարող եք նույն տեղում թափուր աշխատատեղ գտնել և դիմել։",
      "Job.am. աշխատանքի կայք, որտեղ կարող եք տեղադրել ռեզյումեն և հրավերներ ստանալ գործատուներից։",
      "HR Drone. աշխատանքի ընտրություն, որտեղ գործատուները նախ տեսնում են ձեր հմտություններն ու փորձը, ոչ թե անունն ու լուսանկարը։",
      "CVweb. հայալեզու կայք՝ հայերեն և անգլերեն CV-ների համար։",
      "FlowCV. ձևանմուշների մեծ հավաքածու (նշում է ավելի քան 100)։",
      "Canva. դիզայնի ընդհանուր գործիք, եթե ուզում եք ինքներդ ձևավորել էջը։",
      "SmartFileTools. հայերեն, ռուսերեն և անգլերեն մեկ կազմողում, առանց հաշվի, Word արտահանում և AI թարգմանություն։",
    ] },
    { h: "Ինչ չի անում SmartFileTools-ը", bullets: ["Աշխատանքի կայք չէ և ձեր CV-ն գործատուներին չի ուղարկում։", "AI հարցումներն ունեն օրական սահման։", "Սևագիրը պահվում է ձեր բրաուզերում, տեղափոխելու համար օգտագործեք պահուստային ֆայլը։"] },
    { h: "Ինչպես ենք համեմատել", paras: ["Այս էջը հրապարակում է SmartFileTools-ը, այսինքն՝ մենք շահագրգիռ կողմ ենք։ Գրել ենք միայն այն, ինչ յուրաքանչյուր ծառայություն ասում է իր հանրային էջերում նշված օրը, և որակի մասին պնդումներ չենք արել։ Եթե որևէ տվյալ հնացած է, տեղեկացրեք, կուղղենք։"] },
  ],
};

const ru: CompareCopy = {
  metaTitle: "Бесплатные конструкторы резюме в Армении: сравнение",
  metaDescription: "SmartFileTools, Staff.am, Job.am, HR Drone, CVweb, FlowCV и Canva: сравнение по языкам, регистрации, функциям ИИ и экспорту.",
  h1: "Бесплатные конструкторы резюме в Армении: сравнение",
  answer: "Если нужно без регистрации составить резюме на армянском, русском или английском, SmartFileTools подойдёт; если вы одновременно ищете работодателя, сайты вакансий вроде Staff.am или Job.am делают то, чего конструктор резюме не может.",
  sections: [
    { h: "Языки и регистрация", table: { head: ["Сервис", "Заявленные языки резюме", "Регистрация"], rows: [
      ["SmartFileTools", "Армянский, русский, английский", "Не нужна"],
      ["Staff.am", "Не указано (сайт есть на армянском, русском и английском)", "Не указано"],
      ["Job.am", "Не указано (страница конструктора на армянском)", "Не указано"],
      ["HR Drone", "Не указано", "Не нужна"],
      ["CVweb", "Армянский и английский", "Чётко не указано"],
      ["FlowCV", "Не указано", "Для начала не нужна; чтобы сохранить или скачать, нужен бесплатный аккаунт"],
      ["Canva", "Не проверено: см. canva.com", "Не проверено: см. canva.com"],
    ] }, note: `Последняя проверка: ${COMPARE_CHECKED}. «Не указано» значит, что мы не нашли этого на страницах сервиса, а не что функции нет.` },
    { h: "ИИ, экспорт и цена", table: { head: ["Сервис", "Функции ИИ", "Экспорт", "Цена"], rows: [
      ["SmartFileTools", `Переписывание, перевод, подгонка под вакансию (в день: ${ANON} без аккаунта, ${FREE} с бесплатным)`, "PDF, Word, PNG, JPG, TXT", `Бесплатно, шаблонов: ${N}`],
      ["Staff.am", "Для конструктора не указано", "Скачивание есть; формат не указан", "Конструктор заявлен как бесплатный"],
      ["Job.am", "Не указано", "Скачивание есть; формат не указан", "Конструктор заявлен как бесплатный"],
      ["HR Drone", "Отдельная ИИ-проверка резюме", "Не указано", "Бесплатно"],
      ["CVweb", "Не указано", "PDF", "Заявлен как бесплатный"],
      ["FlowCV", "В платном тарифе Pro", "PDF", "Бесплатный тариф с 1 резюме; Pro $5 в месяц при оплате за год"],
      ["Canva", "Не проверено: см. canva.com", "Не проверено: см. canva.com", "Не проверено: см. canva.com"],
    ] }, note: `Последняя проверка: ${COMPARE_CHECKED}. Цены и функции меняются, уточняйте на каждом сайте.` },
    { h: "Когда какой сервис лучше", bullets: [
      "Staff.am: это портал вакансий, где можно найти работу и сразу откликнуться.",
      "Job.am: сайт вакансий, куда можно загрузить резюме и получать приглашения от работодателей.",
      "HR Drone: подбор работы, при котором работодатели сначала видят навыки и опыт, а не имя и фото.",
      "CVweb: армяноязычный сайт для резюме на армянском и английском.",
      "FlowCV: большая библиотека шаблонов (заявлено более 100).",
      "Canva: универсальный инструмент дизайна, если хотите оформить страницу самостоятельно.",
      "SmartFileTools: армянский, русский и английский в одном конструкторе, без аккаунта, экспорт в Word и перевод с ИИ.",
    ] },
    { h: "Чего SmartFileTools не делает", bullets: ["Это не сайт вакансий, и он не отправляет резюме работодателям.", "Число запросов к ИИ в день ограничено.", "Черновик хранится в вашем браузере, для переноса используйте резервный файл."] },
    { h: "Как мы сравнивали", paras: ["Эту страницу публикует SmartFileTools, то есть мы заинтересованная сторона. Мы записали только то, что сервисы сами пишут на своих открытых страницах на указанную дату, и не оценивали качество. Если что-то устарело, напишите нам, и мы исправим."] },
  ],
};

const COPY: Record<Locale, CompareCopy> = { en, hy, ru };
export const compareCopy = (locale: Locale) => COPY[locale];
