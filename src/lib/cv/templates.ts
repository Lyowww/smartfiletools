import type { CvLocale, CvTemplate } from "./model";

export type CvLayout = "single" | "centered" | "banner" | "sidebar" | "sidebar-right" | "timeline";

export interface TemplateDef {
  id: CvTemplate;
  name: string;
  layout: CvLayout;
  /** Single-column, no graphics behind text: parsed reliably by applicant tracking systems. */
  atsSafe: boolean;
  desc: Record<CvLocale, string>;
}

export const TEMPLATES: TemplateDef[] = [
  { id: "classic", name: "Classic", layout: "single", atsSafe: true, desc: { en: "Timeless single column with serif headings and thin rules. The safest choice for applicant tracking systems.", hy: "Դասական միասյունակ դասավորություն սերիֆ վերնագրերով։ Ամենաապահով ընտրությունը ATS համակարգերի համար։", ru: "Вечная одноколоночная классика с засечными заголовками. Самый безопасный выбор для систем отбора резюме (ATS)." } },
  { id: "modern", name: "Modern", layout: "single", atsSafe: true, desc: { en: "Clean single column with a bold accent bar beside your name and colourful section headings.", hy: "Մաքուր միասյունակ դասավորություն՝ անվան կողքին գունավոր գծով և գունավոր վերնագրերով։", ru: "Чистая одноколоночная вёрстка с яркой акцентной полосой у имени и цветными заголовками разделов." } },
  { id: "compact", name: "Compact", layout: "single", atsSafe: true, desc: { en: "Dense, space-saving layout that fits a long career history onto a single page.", hy: "Խտացված, տարածք խնայող դասավորություն, որը երկար կարիերան տեղավորում է մեկ էջում։", ru: "Плотный экономный макет, помещающий долгую карьеру на одну страницу." } },
  { id: "minimal", name: "Minimal", layout: "single", atsSafe: true, desc: { en: "Airy, light and quiet. Generous spacing with small-caps headings lets your content breathe.", hy: "Օդային, թեթև և հանգիստ։ Ազատ ինտերվալները թույլ են տալիս բովանդակությանը «շնչել»։", ru: "Воздушный, лёгкий и спокойный. Щедрые отступы и заголовки капителью дают тексту дышать." } },
  { id: "elegant", name: "Elegant", layout: "centered", atsSafe: true, desc: { en: "Centred header with refined serif typography. Ideal for law, academia, consulting and finance.", hy: "Կենտրոնացված վերնագիր և նրբագեղ սերիֆ տառատեսակ։ Հարմար է իրավունքի, ակադեմիայի, խորհրդատվության և ֆինանսների համար։", ru: "Центрированная шапка и изящный шрифт с засечками. Подходит для юриспруденции, науки, консалтинга и финансов." } },
  { id: "executive", name: "Executive", layout: "banner", atsSafe: true, desc: { en: "Confident full-width colour banner with your name, followed by a clear single column.", hy: "Վստահ գունավոր վերնագիր ամբողջ լայնությամբ՝ ձեր անվամբ, հետո՝ հստակ միասյունակ բովանդակություն։", ru: "Уверенный цветной баннер на всю ширину с вашим именем и далее ясная одна колонка." } },
  { id: "aurora", name: "Aurora", layout: "banner", atsSafe: false, desc: { en: "Eye-catching gradient banner with a round photo. Made for creative and tech roles.", hy: "Աչքի ընկնող գրադիենտ վերնագիր՝ կլոր լուսանկարով։ Ստեղծված է ստեղծագործական և տեխնոլոգիական մասնագիտությունների համար։", ru: "Яркий градиентный баннер с круглым фото. Создан для творческих и технических профессий." } },
  { id: "sidebar", name: "Sidebar", layout: "sidebar", atsSafe: false, desc: { en: "Colourful left sidebar holds contact, skills and languages; experience takes the main column.", hy: "Գունավոր ձախ վահանակում՝ կոնտակտներ, հմտություններ և լեզուներ, իսկ հիմնական սյունակում՝ փորձը։", ru: "Цветная боковая панель слева с контактами, навыками и языками; опыт — в основной колонке." } },
  { id: "midnight", name: "Midnight", layout: "sidebar", atsSafe: false, desc: { en: "Deep navy sidebar with accent highlights — a sharp, professional look that stands out.", hy: "Մուգ կապույտ կողային վահանակ՝ գունավոր շեշտերով. խիստ, պրոֆեսիոնալ և աչքի ընկնող տեսք։", ru: "Глубокая тёмно-синяя боковая панель с акцентами — строгий профессиональный вид, который выделяется." } },
  { id: "paper", name: "Paper", layout: "sidebar", atsSafe: false, desc: { en: "Soft grey sidebar and coloured headings. Friendly, readable and easy on the printer.", hy: "Փափուկ մոխրագույն կողային վահանակ և գունավոր վերնագրեր։ Բարեհամբույր, ընթեռնելի և տպիչի համար խնայող։", ru: "Мягкая серая боковая панель и цветные заголовки. Дружелюбно, читаемо и экономно для принтера." } },
  { id: "timeline", name: "Timeline", layout: "timeline", atsSafe: false, desc: { en: "Career shown on a vertical timeline with accent dots — great for showing progression.", hy: "Կարիերան՝ ուղղահայաց ժամանակագրության վրա՝ գունավոր կետերով։ Հիանալի է առաջընթացը ցույց տալու համար։", ru: "Карьера на вертикальной временной шкале с цветными точками — отлично показывает рост." } },
  { id: "split", name: "Split", layout: "sidebar-right", atsSafe: false, desc: { en: "Main story on the left, a tinted right sidebar for skills, languages and contact.", hy: "Հիմնական պատմությունը՝ ձախում, իսկ աջ գունավոր վահանակում՝ հմտություններ, լեզուներ և կոնտակտներ։", ru: "Основная история слева, а в тонированной правой панели — навыки, языки и контакты." } },
];

export const getTemplate = (id: string) => TEMPLATES.find((t) => t.id === id);
