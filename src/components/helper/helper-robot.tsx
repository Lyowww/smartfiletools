"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { splitLocale, type Locale } from "@/i18n/config";
import { localizeMessage } from "@/i18n/errors";
import { LocalLink, useLocale, useT } from "@/i18n/provider";
import { isSimpleSearch, placeById, searchPlaces } from "@/lib/helper/catalog";
import { adviseFile } from "@/lib/helper/file-advice";
import { inspect, MAX_FILE_BYTES } from "@/lib/workspace/store";
import { FileCard, type FileText, type HelperFile } from "./file-card";
import { RobotIcon } from "./robot-icon";

const TEXT: Record<Locale, { name: string; open: string; close: string; teaser: string; hello: string; ask: string; send: string; thinking: string; found: string; fallback: string; note: string; chips: string[]; attach: string; reading: string; dropHere: string; tooBig: string; empty: string; got: string; file: FileText }> = {
  en: {
    name: "Fily", open: "Open the helper", close: "Close", teaser: "Need help finding a tool?",
    hello: "Hi, I’m Fily. Tell me what you want to do and I’ll take you there, or ask me anything.",
    ask: "Ask me anything…", send: "Send", thinking: "Thinking…", found: "Here is what you need:",
    fallback: "These pages should help:", note: "AI can make mistakes. Don’t type passwords or personal numbers.",
    chips: ["Merge PDF", "Text from a photo", "Make a CV", "Is my file uploaded?"],
    attach: "Add a file", reading: "Looking at your file…", dropHere: "Drop a file here", tooBig: "This file is larger than 100 MB.", empty: "This file is empty.",
    got: "Here is your file. Choose what to do with it:",
    file: {
      openEdit: "Open and edit", openView: "Open", tools: "Tools for this file", convert: "Convert to", fixed: "The name said something else. It is really a {type}, so I fixed the ending.",
      local: "The file stays on your device.", legacy: "This is an old Office format. Open it in Word, Excel or PowerPoint and save as DOCX, XLSX or PPTX, then add it again.",
      archive: "This is a ZIP archive. I can show what is inside, but not edit it.", unsupported: "I can’t open this kind of file yet.", openFail: "Could not open the file.",
    },
  },
  ru: {
    name: "Файли", open: "Открыть помощника", close: "Закрыть", teaser: "Помочь найти нужный инструмент?",
    hello: "Привет, я Файли. Напишите, что хотите сделать, и я покажу где, или спросите что угодно.",
    ask: "Спросите что угодно…", send: "Отправить", thinking: "Думаю…", found: "Вот что вам нужно:",
    fallback: "Эти страницы должны помочь:", note: "ИИ может ошибаться. Не вводите пароли и номера документов.",
    chips: ["Объединить PDF", "Текст с фото", "Создать резюме", "Мой файл куда-то загружается?"],
    attach: "Добавить файл", reading: "Смотрю ваш файл…", dropHere: "Перетащите файл сюда", tooBig: "Файл больше 100 МБ.", empty: "Файл пустой.",
    got: "Вот ваш файл. Выберите, что с ним сделать:",
    file: {
      openEdit: "Открыть и редактировать", openView: "Открыть", tools: "Инструменты для файла", convert: "Преобразовать в", fixed: "В имени было указано другое. На самом деле это {type}, поэтому я исправил расширение.",
      local: "Файл остаётся на вашем устройстве.", legacy: "Это старый формат Office. Откройте его в Word, Excel или PowerPoint, сохраните как DOCX, XLSX или PPTX и добавьте снова.",
      archive: "Это ZIP-архив. Могу показать содержимое, но не редактировать.", unsupported: "Такой файл я пока открыть не могу.", openFail: "Не удалось открыть файл.",
    },
  },
  hy: {
    name: "Ֆայլի", open: "Բացել օգնականը", close: "Փակել", teaser: "Օգնե՞մ գտնել պետքական գործիքը",
    hello: "Բարև, ես Ֆայլին եմ։ Գրեք՝ ինչ եք ուզում անել, և ես ցույց կտամ, կամ հարցրեք ինչ ուզում եք։",
    ask: "Հարցրեք ինչ ուզում եք…", send: "Ուղարկել", thinking: "Մտածում եմ…", found: "Ահա թե ինչ է ձեզ պետք.",
    fallback: "Այս էջերը կօգնեն.", note: "ԱԲ-ն կարող է սխալվել։ Մի գրեք գաղտնաբառեր և անձնական համարներ։",
    chips: ["Միավորել PDF", "Տեքստ լուսանկարից", "Ստեղծել CV", "Իմ ֆայլը վերբեռնվո՞ւմ է"],
    attach: "Ավելացնել ֆայլ", reading: "Նայում եմ ձեր ֆայլը…", dropHere: "Քաշեք ֆայլն այստեղ", tooBig: "Ֆայլը 100 ՄԲ-ից մեծ է։", empty: "Ֆայլը դատարկ է։",
    got: "Ահա ձեր ֆայլը։ Ընտրեք՝ ինչ անել դրա հետ.",
    file: {
      openEdit: "Բացել և խմբագրել", openView: "Բացել", tools: "Գործիքներ այս ֆայլի համար", convert: "Փոխարկել", fixed: "Անվան մեջ այլ բան էր գրված։ Իրականում սա {type} է, ուստի ուղղեցի վերջավորությունը։",
      local: "Ֆայլը մնում է ձեր սարքում։", legacy: "Սա Office-ի հին ձևաչափ է։ Բացեք Word-ում, Excel-ում կամ PowerPoint-ում, պահեք որպես DOCX, XLSX կամ PPTX և նորից ավելացրեք։",
      archive: "Սա ZIP արխիվ է։ Կարող եմ ցույց տալ պարունակությունը, բայց ոչ խմբագրել։", unsupported: "Այս տեսակի ֆայլը դեռ չեմ կարող բացել։", openFail: "Չհաջողվեց բացել ֆայլը։",
    },
  },
};

interface Message {
  from: "user" | "bot";
  text: string;
  places?: string[];
  file?: HelperFile;
}

const SEEN = "sft-helper-seen";

export function HelperRobot() {
  const locale = useLocale();
  const dict = useT();
  const s = TEXT[locale];
  const { rest: path } = splitLocale(usePathname());
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  // Invite once; after that the robot just waits in the corner.
  useEffect(() => {
    if (localStorage.getItem(SEEN)) return;
    const show = setTimeout(() => setTeaser(true), 4000);
    const hide = setTimeout(() => setTeaser(false), 14000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, busy, open]);

  useEffect(() => {
    // Not on touch screens, where it would raise the keyboard over the suggestions.
    if (open && window.matchMedia("(pointer: fine)").matches) field.current?.focus();
  }, [open]);

  const toggle = (next: boolean) => {
    setOpen(next);
    setTeaser(false);
    localStorage.setItem(SEEN, "1");
  };

  async function ask(raw: string) {
    const question = raw.trim().slice(0, 400);
    if (question.length < 2 || busy) return;
    const history = messages.slice(-6).map((m) => ({ role: m.from === "user" ? "user" : "assistant", content: m.text.slice(0, 900) }));
    setMessages((all) => [...all, { from: "user", text: question }]);
    setInput("");
    const reply = (text: string, places: string[]) => setMessages((all) => [...all, { from: "bot", text, places }]);
    const matches = searchPlaces(question).map((p) => p.id);
    if (isSimpleSearch(question)) return reply(s.found, matches);
    setBusy(true);
    try {
      const res = await fetch("/api/helper", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ locale, question, history }) });
      const body = (await res.json()) as { text?: string; places?: string[]; message?: string };
      if (res.ok && body.text !== undefined) reply(body.text || s.found, body.places ?? []);
      else throw new Error(body.message ?? "AI is temporarily unavailable.");
    } catch (err) {
      // Without the AI the robot can still point the way.
      const why = localizeMessage(err instanceof Error && !(err instanceof TypeError) ? err.message : "AI is temporarily unavailable.", dict);
      reply(matches.length ? `${why}\n\n${s.fallback}` : why, matches);
    } finally {
      setBusy(false);
    }
  }

  /** Tells what a file really is from its bytes, then offers to open it or use it in a tool. */
  async function takeFile(file: File | undefined) {
    if (!file || busy) return;
    const reply = (text: string, item?: HelperFile) => setMessages((all) => [...all, { from: "bot", text, file: item }]);
    setMessages((all) => [...all, { from: "user", text: file.name }]);
    if (file.size === 0) return reply(s.empty);
    if (file.size > MAX_FILE_BYTES) return reply(s.tooBig);
    setBusy(true);
    try {
      const detection = await inspect(file, file.name);
      reply(s.got, { file, detection, advice: adviseFile(detection, file.name) });
    } catch (err) {
      reply(err instanceof Error ? err.message : s.file.openFail);
    } finally {
      setBusy(false);
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void ask(input);
  };

  // The file editors use the whole screen, including this corner.
  if (path.startsWith("/workspace/")) return null;

  return (
    <div className="no-print fixed right-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[46] flex flex-col items-end gap-3 sm:right-5 sm:bottom-5">
      {open && (
        <section
          role="dialog"
          aria-label={s.name}
          onKeyDown={(e) => e.key === "Escape" && toggle(false)}
          onDragOver={(e) => {
            if (!e.dataTransfer.types.includes("Files")) return;
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void takeFile(e.dataTransfer.files[0]);
          }}
          className="menu-surface animate-fade-up relative flex h-[min(32rem,calc(100dvh-13rem))] w-[min(23rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-3xl"
        >
          {dragging && (
            <div className="absolute inset-0 z-10 grid place-items-center bg-accent-soft/90 text-base font-semibold text-accent backdrop-blur-sm">{s.dropHere}</div>
          )}
          <header className="flex items-center gap-2 border-b border-[var(--line)] px-4 py-2.5">
            <RobotIcon happy className="size-9" />
            <h2 className="flex-1 font-semibold">{s.name}</h2>
            <button type="button" onClick={() => toggle(false)} aria-label={s.close} className="grid size-9 place-items-center rounded-xl text-muted hover:bg-accent-soft">
              <Icon name="x" className="size-5" />
            </button>
          </header>

          <div aria-live="polite" className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 text-sm">
            <p className="w-fit max-w-[88%] rounded-2xl rounded-bl-md bg-accent-soft px-3.5 py-2.5">{s.hello}</p>
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {s.chips.map((chip) => (
                  <button key={chip} type="button" onClick={() => void ask(chip)} className="rounded-full border border-[var(--line)] bg-[var(--glass-a)] px-3 py-1.5 font-medium text-accent hover:bg-accent-soft">
                    {chip}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) =>
              m.from === "user" ? (
                <p key={i} className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-accent px-3.5 py-2.5 break-words text-accent-fg">{m.text}</p>
              ) : (
                <div key={i} className="max-w-[88%] space-y-2">
                  <p className="w-fit rounded-2xl rounded-bl-md bg-accent-soft px-3.5 py-2.5 break-words whitespace-pre-line">{m.text}</p>
                  {m.file && <FileCard item={m.file} text={s.file} locale={locale} onLeave={() => toggle(false)} />}
                  {m.places?.map((id) => {
                    const place = placeById(id);
                    return (
                      place && (
                        <LocalLink key={id} href={place.href} onClick={() => toggle(false)} className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-[var(--glass-a)] px-3.5 py-2.5 font-semibold text-accent hover:bg-accent-soft">
                          {place.name[locale]}
                          <Icon name="arrow-right" className="size-4" />
                        </LocalLink>
                      )
                    );
                  })}
                </div>
              ),
            )}
            {busy && <p className="w-fit animate-pulse rounded-2xl rounded-bl-md bg-accent-soft px-3.5 py-2.5 text-muted">{s.thinking}</p>}
            <div ref={end} />
          </div>

          <form onSubmit={submit} className="space-y-1.5 border-t border-[var(--line)] p-3">
            <div className="flex gap-2">
              <input ref={picker} type="file" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { void takeFile(e.target.files?.[0]); e.target.value = ""; }} />
              <button type="button" onClick={() => picker.current?.click()} disabled={busy} aria-label={s.attach} title={s.attach} className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[var(--line)] bg-[var(--glass-a)] text-accent hover:bg-accent-soft disabled:opacity-45">
                <Icon name="plus" className="size-5" />
              </button>
              <input ref={field} value={input} onChange={(e) => setInput(e.target.value)} maxLength={400} placeholder={s.ask} aria-label={s.ask} className="min-w-0 flex-1 rounded-2xl border border-[var(--line)] bg-[var(--glass-a)] px-3.5 py-2.5 text-base sm:text-sm" />
              <button type="submit" disabled={busy || input.trim().length < 2} aria-label={s.send} className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-accent-fg disabled:opacity-45">
                <Icon name="arrow-up" className="size-5" />
              </button>
            </div>
            <p className="text-[11px] text-subtle">{s.note}</p>
          </form>
        </section>
      )}

      <div className="flex items-center gap-2">
        {teaser && !open && (
          <button type="button" onClick={() => toggle(true)} className="menu-surface animate-fade-up rounded-2xl rounded-br-md px-3.5 py-2.5 text-sm font-medium shadow-lg">
            {s.teaser}
          </button>
        )}
        <button
          type="button"
          onClick={() => toggle(!open)}
          aria-label={open ? s.close : s.open}
          aria-expanded={open}
          className="sft-robot-button grid size-16 place-items-center rounded-full transition hover:scale-110 active:scale-95"
        >
          <RobotIcon happy={open} className="size-12" />
        </button>
      </div>
    </div>
  );
}
