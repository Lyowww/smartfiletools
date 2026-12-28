/**
 * Questions specific to the main tools, shown above the general ones. Facts follow the code and plan limits.
 * TODO: native review (Armenian): FAQ on /hy/armenian-ocr, /hy/pdf/merge, /hy/pdf/compress, /hy/translate
 * TODO: native review (Russian): FAQ on /ru/armenian-ocr, /ru/pdf/merge, /ru/pdf/compress, /ru/translate
 */
import type { Locale } from "@/i18n/config";
import { PLAN_ENTITLEMENTS } from "@/lib/plans/entitlements";

const { maxFileMb: MB, maxFilesPerJob: FILES, ocrPagesPerJob: PAGES } = PLAN_ENTITLEMENTS.anonymous;

type Faqs = Record<Locale, { q: string; a: string }[]>;

export const TOOL_FAQS: Record<string, Faqs> = {
  "armenian-ocr": {
    en: [
      { q: "Can it read Armenian text from a photo or scanned PDF?", a: `Yes. Upload a photo, screenshot or PDF; AI mode reads it most accurately, and the on-device mode recognises printed Armenian letters. Without an account it reads up to ${PAGES} pages at a time.` },
      { q: "How accurate is Armenian OCR?", a: "AI mode is the most accurate. The on-device mode is in beta: clear, printed text works best, while handwriting and blurry photos give more mistakes. Check the result." },
      { q: "Can it read Armenian mixed with English or Russian?", a: "Yes. Select the extra language together with Armenian before you start." },
    ],
    hy: [
      { q: "Կարո՞ղ է կարդալ հայերեն տեքստը լուսանկարից կամ սկանավորված PDF-ից։", a: `Այո։ Վերբեռնեք լուսանկար, սքրինշոթ կամ PDF, և գործիքը կճանաչի տպագիր հայերեն տառերը։ Առանց հաշվի միանգամից կարդում է մինչև ${PAGES} էջ։` },
      { q: "Որքանո՞վ է ճշգրիտ հայերեն OCR-ը։", a: "Այն դեռ բետա փուլում է։ Լավագույնը կարդացվում է հստակ, ուղիղ, տպագիր տեքստը. ձեռագիրը, զարդատառերը և մշուշոտ լուսանկարները ավելի շատ սխալներ են տալիս, ուստի ստուգեք արդյունքը։" },
      { q: "Կարո՞ղ է կարդալ անգլերենի կամ ռուսերենի հետ խառը հայերեն տեքստ։", a: "Այո։ Սկսելուց առաջ հայերենի հետ ընտրեք նաև լրացուցիչ լեզուն։" },
    ],
    ru: [
      { q: "Читает ли он армянский текст с фото или сканированного PDF?", a: `Да. Загрузите фото, скриншот или PDF, и инструмент распознает печатные армянские буквы. Без аккаунта за раз читается до ${PAGES} страниц.` },
      { q: "Насколько точен армянский OCR?", a: "Это бета-версия. Лучше всего читается чёткий, ровный печатный текст; рукопись, декоративные шрифты и размытые фото дают больше ошибок, поэтому проверяйте результат." },
      { q: "Читает ли он армянский вместе с английским или русским?", a: "Да. Перед запуском выберите дополнительный язык вместе с армянским." },
    ],
  },
  "pdf-merge": {
    en: [
      { q: "How many PDFs can I merge at once?", a: `Up to ${FILES} files of up to ${MB} MB each without an account.` },
      { q: "Does merging reduce quality?", a: "No. Pages are copied as they are, without re-compression." },
    ],
    hy: [
      { q: "Քանի՞ PDF կարող եմ միացնել միանգամից։", a: `Առանց հաշվի՝ մինչև ${FILES} ֆայլ, յուրաքանչյուրը՝ մինչև ${MB} ՄԲ։` },
      { q: "Միացնելիս որակն ընկնո՞ւմ է։", a: "Ոչ։ Էջերը պատճենվում են այնպես, ինչպես կան՝ առանց վերասեղմման։" },
    ],
    ru: [
      { q: "Сколько PDF можно объединить за раз?", a: `Без аккаунта до ${FILES} файлов, каждый до ${MB} МБ.` },
      { q: "Ухудшается ли качество при объединении?", a: "Нет. Страницы копируются как есть, без повторного сжатия." },
    ],
  },
  "pdf-compress": {
    en: [
      { q: "How much smaller will my PDF get?", a: "It depends on how the file was made. This is lossless clean-up: some files shrink noticeably, while PDFs made mostly of photos may not shrink at all." },
      { q: "Will text or images lose quality?", a: "No. Nothing is downsampled." },
    ],
    hy: [
      { q: "Որքա՞ն կփոքրանա իմ PDF-ը։", a: "Կախված է նրանից, թե ինչպես է ստեղծվել ֆայլը։ Սա անկորուստ մաքրում է. որոշ ֆայլեր նկատելիորեն փոքրանում են, իսկ հիմնականում լուսանկարներից կազմված PDF-ները կարող են ընդհանրապես չփոքրանալ։" },
      { q: "Տեքստի կամ նկարների որակը կընկնի՞։", a: "Ոչ։ Նկարների լուծաչափը չի նվազեցվում։" },
    ],
    ru: [
      { q: "Насколько уменьшится мой PDF?", a: "Зависит от того, как создан файл. Это очистка без потерь: одни файлы заметно уменьшаются, а PDF из одних фотографий может не уменьшиться совсем." },
      { q: "Пострадает ли качество текста и картинок?", a: "Нет. Разрешение изображений не снижается." },
    ],
  },
  "file-translator": {
    en: [{ q: "Can it translate a document into or from Armenian?", a: "Yes. Choose Armenian, Russian, English or another language as the target. Proofread important documents, because AI translation can be wrong in places." }],
    hy: [
      { q: "Կարո՞ղ է փաստաթուղթը թարգմանել հայերեն կամ հայերենից։", a: "Այո։ Որպես թիրախ լեզու ընտրեք հայերեն, ռուսերեն, անգլերեն կամ այլ լեզու։ Կարևոր փաստաթղթերը վերընթերցեք, քանի որ AI թարգմանությունը տեղ-տեղ կարող է սխալվել։" },
      { q: "Ի՞նչ ձևաչափով ֆայլ կստանամ։", a: "Նույն տեսակի՝ DOCX, PPTX, XLSX, TXT, HTML, SRT, CSV կամ JSON։ PDF-ը վերադառնում է որպես PDF, ինչպես նաև խմբագրելի Word պատճեն։" },
    ],
    ru: [
      { q: "Переводит ли он на армянский и с армянского?", a: "Да. Выберите армянский, русский, английский или другой язык перевода. Важные документы перечитывайте: ИИ-перевод местами может ошибаться." },
      { q: "В каком формате я получу файл?", a: "В том же: DOCX, PPTX, XLSX, TXT, HTML, SRT, CSV или JSON. PDF возвращается в виде PDF и редактируемой копии Word." },
    ],
  },
};
