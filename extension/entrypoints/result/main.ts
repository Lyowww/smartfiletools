import { browser } from "wxt/browser";
import { runAssistant, type AiLanguage, type AiTask } from "@/lib/ai";
import { SITE_ORIGIN } from "@/lib/config";
import { FriendlyError, fromException } from "@/lib/errors";
import { getLang, translator, type Lang, type T } from "@/lib/i18n";
import { takeJob, type Job } from "@/lib/jobs";
import { dataUrlToBlob, recognize, type OcrLang } from "@/lib/ocr";
import { siteUrl } from "@/lib/tools";

const app = document.getElementById("app")!;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...kids: (Node | string)[]) {
  const node = document.createElement(tag);
  const { class: cls, ...rest } = props;
  if (cls) node.className = cls;
  Object.assign(node, rest);
  node.append(...kids);
  return node;
}

function showError(host: HTMLElement, t: T, err: unknown) {
  const f = fromException(err);
  host.replaceChildren(el("p", { class: "error", role: "alert" }, t(f.key, f.vars)));
}

async function copyButton(t: T, get: () => string) {
  const b = el("button", { class: "btn", type: "button" }, t("copy"));
  b.addEventListener("click", async () => {
    await navigator.clipboard.writeText(get());
    b.textContent = t("copied");
    setTimeout(() => (b.textContent = t("copy")), 1500);
  });
  return b;
}

const openLink = (t: T, lang: Lang, path: string) => {
  const a = el("a", { class: "btn", target: "_blank", rel: "noopener", title: t("openInSiteHint") }, t("openInSite"));
  a.href = siteUrl(SITE_ORIGIN, lang, path, "result");
  return a;
};

function option(value: string, label: string) {
  return new Option(label, value);
}

async function ocrView(job: Extract<Job, { kind: "ocr" }>, lang: Lang, t: T) {
  document.title = t("ocrTitle");
  const blob = await dataUrlToBlob(job.image);
  const preview = el("img", { class: "preview", alt: "", src: job.image });
  const select = el("select", { class: "field", id: "ocrLang" });
  select.append(option("auto", t("langAuto")), option("hye", t("langHy")), option("eng", t("langEn")), option("rus", t("langRu")));
  const run = el("button", { class: "btn primary", type: "button" }, t("runOcr"));
  const status = el("div", {});
  const out = el("textarea", { class: "field", rows: 8, readOnly: false, hidden: true });
  out.setAttribute("aria-label", t("ocrTitle"));
  const actions = el("div", { class: "row", hidden: true });
  const meta = el("p", { class: "muted" });
  const label = el("label", {}, t("ocrLanguage"), select);
  app.replaceChildren(el("h1", {}, t("ocrTitle")), preview, label, el("div", { class: "row" }, run), status, out, meta, actions);

  actions.append(await copyButton(t, () => out.value), openLink(t, lang, select.value === "hye" ? "/armenian-ocr" : "/image-to-text"));

  const go = async () => {
    run.disabled = true;
    out.hidden = true;
    actions.hidden = true;
    meta.textContent = "";
    const bar = el("progress", { max: 1, value: 0 });
    const msg = el("p", { class: "muted" }, t("loadingEngine"));
    status.replaceChildren(msg, bar);
    try {
      const r = await recognize(blob, select.value as OcrLang, (s, p) => {
        msg.textContent = s === "loading" ? t("loadingEngine") : t("reading");
        bar.value = p;
      });
      status.replaceChildren();
      if (!r.text) {
        status.append(el("p", { class: "muted" }, t("nothingFound")));
      } else {
        out.value = r.text;
        out.hidden = false;
        actions.hidden = false;
        meta.textContent = `${t("confidence")}: ${Math.round(r.confidence)}%`;
        if (select.value !== "eng" && select.value !== "rus") meta.append(el("br"), t("armenianNote"));
        out.focus();
      }
    } catch (err) {
      showError(status, t, err);
    } finally {
      run.disabled = false;
    }
  };
  run.addEventListener("click", go);
  // The reader starts by itself: the image was chosen on purpose and never leaves the device.
  select.addEventListener("change", () => void go());
  void go();
}

async function aiView(job: Extract<Job, { kind: "ai" }>, lang: Lang, t: T) {
  document.title = t("aiTitle");
  const input = el("textarea", { class: "field", value: job.text });
  input.setAttribute("aria-label", t("aiTitle"));
  const task = el("select", { class: "field" });
  task.append(option("improve", t("taskImprove")), option("rewrite", t("taskRewrite")), option("translate", t("taskTranslate")), option("summarize", t("taskSummarize")), option("explain", t("taskExplain")));
  const language = el("select", { class: "field" });
  language.append(option("auto", t("aiAuto")), option("English", t("langEn")), option("Armenian", t("langHy")), option("Russian", t("langRu")));
  const target: AiLanguage = lang === "hy" ? "Armenian" : lang === "ru" ? "Russian" : "English";
  const sync = () => {
    if (task.value === "translate" && language.value === "auto") language.value = target;
  };
  task.addEventListener("change", sync);
  const run = el("button", { class: "btn primary", type: "button" }, t("runAi"));
  const status = el("div", {});
  const out = el("textarea", { class: "field", rows: 8, hidden: true });
  const actions = el("div", { class: "row", hidden: true });
  const left = el("p", { class: "muted" });
  actions.append(await copyButton(t, () => out.value), openLink(t, lang, "/ai"));
  app.replaceChildren(
    el("h1", {}, t("aiTitle")),
    el("p", { class: "muted" }, t("aiPrivacy")),
    input,
    el("label", {}, t("aiTask"), task),
    el("label", {}, t("aiLanguage"), language),
    el("div", { class: "row" }, run),
    status,
    out,
    left,
    actions,
  );
  run.addEventListener("click", async () => {
    run.disabled = true;
    status.replaceChildren(el("p", { class: "muted" }, t("working")));
    try {
      const r = await runAssistant(input.value, task.value as AiTask, language.value as AiLanguage);
      status.replaceChildren();
      out.value = r.text;
      out.hidden = false;
      actions.hidden = false;
      if (typeof r.remaining === "number") left.textContent = t("aiLeft", { n: r.remaining });
    } catch (err) {
      showError(status, t, err);
    } finally {
      run.disabled = false;
    }
  });
}

async function main() {
  const lang = await getLang();
  const t = translator(lang);
  document.documentElement.lang = lang;
  const id = new URLSearchParams(location.search).get("job") ?? "";
  const job = await takeJob(id);
  if (!job) return app.replaceChildren(el("p", { class: "error" }, t("errExpired")));
  if (job.kind === "notice") return app.replaceChildren(el("h1", {}, t("resultTitle")), el("p", { class: "note" }, job.message));
  try {
    if (job.kind === "ocr") await ocrView(job, lang, t);
    else await aiView(job, lang, t);
  } catch (err) {
    app.replaceChildren(el("p", { class: "error" }, t(err instanceof FriendlyError ? err.key : "errGeneric")));
  }
  void browser;
}
void main();
