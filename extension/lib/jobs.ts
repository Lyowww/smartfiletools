import { browser } from "wxt/browser";

/** Something the side panel should show: sent by a right-click, the shortcut or the popup. */
export type Job =
  | { kind: "ocr"; image: string }
  | { kind: "ai"; text: string }
  | { kind: "notice"; key: string };

const keyFor = (windowId: number) => `job:${windowId}`;

/** Hands work to the side panel of one window through session storage (cleared when the browser closes). */
export async function sendJob(windowId: number, job: Job): Promise<void> {
  await browser.storage.session.set({ [keyFor(windowId)]: job });
}

/** Calls `show` for the waiting job, if any, and for every later one. Each job is delivered once. */
export async function watchJobs(windowId: number, show: (job: Job) => void): Promise<void> {
  const key = keyFor(windowId);
  const take = async () => {
    const job = (await browser.storage.session.get(key))[key] as Job | undefined;
    if (!job) return;
    await browser.storage.session.remove(key);
    show(job);
  };
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === "session" && changes[key]?.newValue) void take();
  });
  await take();
}
