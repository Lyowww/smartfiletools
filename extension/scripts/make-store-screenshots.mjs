// Draws the five Chrome Web Store screenshots (1280×800, 24-bit PNG) in EN, HY and RU.
// The screens are the real built extension (run `npm run build` first) in headless Chrome, with the browser
// APIs stubbed. OCR really runs; the AI answer is a fixed sample, so nothing is sent anywhere.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist/chrome-mv3");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const OCR_LINES = ["Բարի գալուստ", "Սա փորձնական տեքստ է։", "Welcome to Yerevan.", "Добро пожаловать!"];
const sample = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="420"><rect width="900" height="420" fill="#faf8f2"/>
${OCR_LINES.map((line, i) => `<text x="60" y="${105 + i * 82}" font-family="Helvetica, Arial" font-size="${i ? 44 : 54}" font-weight="${i ? 400 : 700}" fill="#1a1a1a">${line}</text>`).join("")}</svg>`)).png().toBuffer();
const sampleUrl = `data:image/png;base64,${sample.toString("base64")}`;

const AI = {
  en: { input: "Բարև ձեզ։ Մեր հանդիպումը տեղափոխվել է ուրբաթ՝ ժամը 15:00։ Խնդրում ենք հաստատել ձեր մասնակցությունը։", answer: "Hello! Our meeting has been moved to Friday at 15:00. Please confirm that you can attend." },
  hy: { input: "Hello! Our meeting has been moved to Friday at 15:00. Please confirm that you can attend.", answer: "Բարև ձեզ։ Մեր հանդիպումը տեղափոխվել է ուրբաթ՝ ժամը 15:00։ Խնդրում ենք հաստատել ձեր մասնակցությունը։" },
  ru: { input: "Hello! Our meeting has been moved to Friday at 15:00. Please confirm that you can attend.", answer: "Здравствуйте! Наша встреча перенесена на пятницу, 15:00. Пожалуйста, подтвердите своё участие." },
};

// [headline, line under it]
const SHOTS = [
  { page: "sidepanel", tab: "convert", text: {
    en: ["PDF tools beside any page", "Merge, compress, split and convert. Your files stay on your device."],
    hy: ["PDF գործիքներ՝ ցանկացած էջի կողքին", "Միացրեք, սեղմեք, բաժանեք և փոխարկեք։ Ֆայլերը մնում են ձեր սարքում։"],
    ru: ["PDF-инструменты рядом с любой страницей", "Объединяйте, сжимайте, разделяйте и конвертируйте. Файлы остаются на устройстве."] } },
  { page: "sidepanel", tab: "scan", text: {
    en: ["Get the text from any picture", "Armenian, English and Russian, read on your device."],
    hy: ["Ստացեք տեքստը ցանկացած նկարից", "Հայերեն, անգլերեն և ռուսերեն՝ հենց ձեր սարքում։"],
    ru: ["Получите текст из любой картинки", "Армянский, английский и русский, прямо на устройстве."] } },
  { page: "sidepanel", tab: "ai", text: {
    en: ["Translate and improve with AI", "Text is sent only when you choose an action."],
    hy: ["Թարգմանեք և լավացրեք AI-ով", "Տեքստն ուղարկվում է միայն, երբ ընտրում եք գործողությունը։"],
    ru: ["Переводите и улучшайте с ИИ", "Текст отправляется, только когда вы выбираете действие."] } },
  { page: "popup", tab: "convert", text: {
    en: ["Every tool, one click away", "Search free PDF tools, converters, OCR and CV builder."],
    hy: ["Բոլոր գործիքները՝ մեկ սեղմումով", "Անվճար PDF գործիքներ, փոխարկիչներ, OCR և CV կազմիչ։"],
    ru: ["Все инструменты в один клик", "Бесплатные PDF-инструменты, конвертеры, OCR и конструктор резюме."] } },
  { page: "sidepanel", tab: "site", text: {
    en: ["Start your own website", "Pick a template, edit it and publish it from smartfiletools.app."],
    hy: ["Ստեղծեք ձեր սեփական կայքը", "Ընտրեք ձևանմուշ, խմբագրեք և հրապարակեք smartfiletools.app-ում։"],
    ru: ["Создайте собственный сайт", "Выберите шаблон, отредактируйте и опубликуйте на smartfiletools.app."] } },
];

/** Stands in for the browser's extension APIs. */
const stub = `(() => {
  const q = new URLSearchParams(location.search), lang = q.get("lang"), tab = q.get("tab");
  const make = () => new Proxy(function () {}, {
    get: (t, k) => (k === "then" ? undefined : (t[k] ??= make())),
    apply: () => Promise.resolve({}),
  });
  const c = make();
  c.runtime.id = "preview";
  c.runtime.getURL = (p) => location.origin + p;
  c.storage.local.get = () => Promise.resolve({ lang, tab });
  let job = tab === "scan" ? { kind: "ocr", image: ${JSON.stringify(sampleUrl)} } : undefined;
  c.storage.session.get = () => Promise.resolve(job ? { "job:1": job } : {});
  c.storage.session.remove = () => Promise.resolve((job = undefined));
  c.windows.getCurrent = () => Promise.resolve({ id: 1 });
  c.tabs.query = () => Promise.resolve([]);
  c.i18n.getUILanguage = () => lang;
  Object.defineProperty(window, "chrome", { value: c, configurable: true, writable: true });
  const real = window.fetch;
  const answers = ${JSON.stringify(Object.fromEntries(Object.entries(AI).map(([k, v]) => [k, v.answer])))};
  window.fetch = (u, o) => String(u).includes("/api/ai") ? Promise.resolve(new Response(JSON.stringify({ text: answers[lang] }))) : real(u, o);
})();`;

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const frame = (shot, lang) => {
  const [title, line] = shot.text[lang];
  const popup = shot.page === "popup";
  // Logical size of the extension screen, then how much it is scaled to fit.
  const [w, h, scale] = popup ? [360, 640, 1.1] : [400, shot.tab === "convert" ? 700 : 880, shot.tab === "convert" ? 1.03 : 0.82];
  const picture = shot.tab === "scan" ? `<img class="sample" src="${sampleUrl}" alt="">` : "";
  const icon = readFileSync(join(root, "..", "src/app/icon.svg")).toString("base64");
  return `<!doctype html><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}body{width:1280px;height:800px;overflow:hidden;background:linear-gradient(145deg,#1c1c24,#08080a 55%,#030304);color:#f2f2f4;font-family:-apple-system,"Helvetica Neue","Noto Sans Armenian",sans-serif}
svg{position:absolute;inset:0}.copy{position:absolute;left:80px;top:0;height:800px;width:620px;display:flex;flex-direction:column;justify-content:center;gap:26px}
.brand{display:flex;align-items:center;gap:14px;font-size:24px;font-weight:700}.brand img{width:48px;height:48px}
h1{font-size:54px;line-height:1.12;letter-spacing:-.025em}p{font-size:23px;line-height:1.45;color:#a9a9b4}
.sample{width:480px;border-radius:16px;box-shadow:0 30px 60px -30px #000;transform:rotate(-2deg);margin-top:10px}
.device{position:absolute;right:90px;top:50%;width:${Math.round(w * scale)}px;height:${Math.round(h * scale)}px;transform:translateY(-50%);border-radius:22px;overflow:hidden;border:1px solid rgb(255 255 255/.16);box-shadow:0 40px 90px -30px #000;background:#030304}
iframe{width:${w}px;height:${h}px;border:0;transform:scale(${scale});transform-origin:0 0}
</style>
<svg width="1280" height="800" fill="none" stroke="#fff" stroke-opacity=".12"><path d="M-80 330C240 -40 860 -80 1360 230"/><path d="M-80 365C250 0 870 -45 1360 280" stroke-width=".6"/><path d="M180 860C340 560 900 520 1360 600"/></svg>
<div class="copy"><div class="brand"><img src="data:image/svg+xml;base64,${icon}">smartfiletools</div><h1>${escape(title)}</h1><p>${escape(line)}</p>${picture}</div>
<div class="device"><iframe src="/${shot.page}.html?lang=${lang}&tab=${shot.tab}"></iframe></div>`;
};

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".wasm": "application/wasm", ".png": "image/png" };
const server = createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const send = (body, type) => res.writeHead(200, { "Content-Type": type }).end(body);
  if (url.pathname === "/stub.js") return send(stub, "text/javascript");
  if (url.pathname === "/frame") return send(frame(SHOTS[Number(url.searchParams.get("n"))], url.searchParams.get("lang")), TYPES[".html"]);
  try {
    const path = join(dist, normalize(url.pathname));
    let body = readFileSync(path);
    if (path.endsWith(".html")) body = body.toString().replace("<head>", '<head><script src="/stub.js"></script>');
    send(body, TYPES[extname(path)] ?? "application/octet-stream");
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const origin = `http://127.0.0.1:${server.address().port}`;

const profile = mkdtempSync(join(tmpdir(), "sft-shots-"));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--hide-scrollbars", "--no-first-run"], { stdio: ["ignore", "ignore", "pipe"] });
const wsUrl = await new Promise((ok, fail) => {
  chrome.stderr.on("data", (d) => {
    const m = String(d).match(/DevTools listening on (ws:\S+)/);
    if (m) ok(m[1]);
  });
  chrome.on("exit", () => fail(new Error("Chrome did not start")));
});

const ws = new WebSocket(wsUrl);
await new Promise((ok) => (ws.onopen = ok));
let id = 0;
const waiting = new Map();
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  waiting.get(m.id)?.(m);
};
const cdp = (method, params = {}, sessionId) =>
  new Promise((ok, fail) => {
    const mine = ++id;
    waiting.set(mine, (m) => (m.error ? fail(new Error(m.error.message)) : ok(m.result)));
    ws.send(JSON.stringify({ id: mine, method, params, sessionId }));
  });
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

try {
  const { targetId } = await cdp("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await cdp("Target.attachToTarget", { targetId, flatten: true });
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "dark" }] }, sessionId);
  const run = async (expression) => (await cdp("Runtime.evaluate", { expression, returnByValue: true }, sessionId)).result.value;
  const until = async (expression, what) => {
    for (let i = 0; i < 240; i++) {
      if (await run(expression)) return;
      await sleep(500);
    }
    throw new Error(`Timed out waiting for ${what}`);
  };
  const doc = `document.querySelector("iframe")?.contentDocument`;

  for (const lang of ["en", "hy", "ru"]) {
    for (const [n, shot] of SHOTS.entries()) {
      await cdp("Page.navigate", { url: `${origin}/frame?n=${n}&lang=${lang}` }, sessionId);
      await sleep(500);
      await until(shot.page === "popup" ? `!!${doc}?.querySelector("#grid li")` : `!!${doc}?.querySelector("#tab-${shot.tab}[aria-selected=true]")`, `${lang} ${shot.tab}`);
      if (shot.tab === "ai") {
        await run(`(() => { const d = ${doc}; const t = d.querySelector("#view-ai textarea"); t.value = ${JSON.stringify(AI[lang].input)}; t.dispatchEvent(new Event("input")); d.querySelector('[data-task="translate"]').click(); })()`);
        await until(`!!${doc}.querySelector("#view-ai .answer textarea")?.value`, "AI answer");
      }
      if (shot.tab === "scan") {
        await until(`!!${doc}.querySelector("#view-scan .answer textarea")?.value`, "OCR");
        console.info(`${lang} OCR read:`, JSON.stringify(await run(`${doc}.querySelector("#view-scan .answer textarea").value`)));
      }
      await sleep(900);
      // Bring the result into view.
      if (shot.tab === "ai" || shot.tab === "scan") await run(`${doc}.defaultView.scrollTo({ top: 99999, behavior: "instant" })`);
      else await run(`${doc}.activeElement?.blur()`);
      await sleep(600);
      const { data } = await cdp("Page.captureScreenshot", { format: "png" }, sessionId);
      await sharp(Buffer.from(data, "base64")).flatten({ background: "#030304" }).removeAlpha().png().toFile(join(root, "store-listing/screenshots", lang, `screenshot-${n + 1}.png`));
      console.info(`${lang}/screenshot-${n + 1}.png`);
    }
  }
} finally {
  ws.close();
  chrome.kill();
  server.close();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true });
}
