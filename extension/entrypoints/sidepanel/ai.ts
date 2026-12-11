import { runAssistant, type AiLanguage, type AiTask } from "@/lib/ai";
import { button, el } from "@/lib/dom";
import { dropdown } from "@/lib/dropdown";
import { FriendlyError } from "@/lib/errors";
import { icon, type IconName } from "@/lib/icons";
import { iconButton, tile, type Tone } from "@/lib/ui";
import { busy, copyButton, errorBox, field, privacy, statusArea, type Context, type View } from "./shared";

const TASKS: [AiTask, key: string, IconName, Tone][] = [
  ["translate", "taskTranslate", "translate", "blue"],
  ["improve", "taskImprove", "sparkles", "violet"],
  ["summarize", "taskSummarize", "summary", "teal"],
  ["rewrite", "taskRewrite", "edit", "amber"],
  ["explain", "taskExplain", "bulb", "green"],
  ["extract", "taskExtract", "key", "rose"],
  ["humanize", "taskHumanize", "smile", "amber"],
  ["detect", "taskDetect", "search", "blue"],
  ["ask", "taskAsk", "help", "violet"],
];

export function aiView({ t, lang }: Context): View & { setText: (text: string) => void } {
  const input = el("textarea", { rows: 5, placeholder: t("aiPlaceholder") });
  input.setAttribute("aria-label", t("aiPlaceholder"));
  const count = el("span", {});
  const recount = () => (count.textContent = t("chars", { n: input.value.length }));
  input.addEventListener("input", recount);
  const clear = iconButton("x", t("clear"), () => {
    input.value = "";
    recount();
    input.focus();
  });
  const editor = el("div", { class: "editor card" }, input, el("div", { class: "editor-foot" }, count, clear));
  recount();

  const language = dropdown({
    label: t("aiLanguage"),
    choices: [
      { value: "auto", label: t("aiAuto"), icon: "A" },
      { value: "English", label: t("langEn"), icon: "EN" },
      { value: "Armenian", label: t("langHy"), icon: "HY" },
      { value: "Russian", label: t("langRu"), icon: "RU" },
    ],
  });
  const mine: AiLanguage = lang === "hy" ? "Armenian" : lang === "ru" ? "Russian" : "English";

  const question = el("input", { class: "field", type: "text", placeholder: t("question"), maxLength: 500 });
  question.setAttribute("aria-label", t("question"));
  const ask = el("form", { class: "ask", hidden: true }, question, el("button", { class: "btn primary", type: "submit" }, t("runAi")));

  const status = statusArea();
  const out = el("textarea", { rows: 8 });
  out.setAttribute("aria-label", t("answer"));
  const left = el("p", { class: "muted small center" });
  const reuse = button("", () => {
    input.value = out.value;
    recount();
    result.hidden = true;
    input.focus();
  });
  reuse.append(icon("arrow-up", 16), t("useAsInput"));
  const result = el("div", { class: "stack", hidden: true }, el("div", { class: "section" }, el("h2", {}, t("answer")), el("div", { class: "editor card answer" }, out)), el("div", { class: "row" }, copyButton(t, () => out.value), reuse));

  const tiles = TASKS.map(([task, key, name, tone]) => {
    const b = tile(name, tone, t(key), () => {
      mark(b);
      ask.hidden = task !== "ask";
      if (task === "ask") question.focus();
      else void run(task);
    });
    b.dataset.task = task;
    return b;
  });
  const mark = (chosen: HTMLElement) => tiles.forEach((b) => b.setAttribute("aria-pressed", String(b === chosen)));

  async function run(task: AiTask) {
    const text = input.value.trim();
    const fail = (key: string) => status.replaceChildren(errorBox(t, new FriendlyError(key)));
    if (!text) return fail("errNoText");
    if (task === "ask" && !question.value.trim()) return fail("errNoQuestion");
    // "Same as the text" makes no sense for a translation, so it means the interface language there.
    // The dropdown is left alone: the next action must still answer in the text's own language.
    const target = task === "translate" && language.value === "auto" ? mine : (language.value as AiLanguage);
    tiles.forEach((b) => (b.disabled = true));
    result.hidden = true;
    status.replaceChildren(...busy(t("working")));
    status.scrollIntoView({ block: "nearest", behavior: "smooth" });
    try {
      const r = await runAssistant(text, task, target, task === "ask" ? question.value.trim() : undefined);
      status.replaceChildren();
      out.value = r.text;
      result.hidden = false;
      if (typeof r.remaining === "number") left.textContent = t("aiLeft", { n: r.remaining });
      result.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } catch (err) {
      status.replaceChildren(errorBox(t, err));
    } finally {
      tiles.forEach((b) => (b.disabled = false));
    }
  }
  ask.addEventListener("submit", (e) => {
    e.preventDefault();
    void run("ask");
  });

  const root = el(
    "section",
    { class: "view" },
    editor,
    field(t("aiLanguage"), language.root),
    el("div", { class: "section" }, el("h2", {}, t("whatToDo")), el("div", { class: "tiles" }, ...tiles)),
    ask,
    status,
    result,
    left,
    privacy(t("aiOnClick")),
  );
  return {
    root,
    setText(text) {
      input.value = text;
      recount();
      result.hidden = true;
      status.replaceChildren();
    },
  };
}
