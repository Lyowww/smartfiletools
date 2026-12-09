import { browser } from "wxt/browser";

export type Job =
  | { kind: "ocr"; image: string; hy?: boolean }
  | { kind: "ai"; text: string }
  | { kind: "notice"; message: string };

/** Hands work to the result window through session storage (cleared when the browser closes). */
export async function startJob(job: Job): Promise<void> {
  const id = crypto.randomUUID();
  await browser.storage.session.set({ [`job:${id}`]: job });
  await browser.windows.create({ url: browser.runtime.getURL(`/result.html?job=${id}`), type: "popup", width: 480, height: 680 });
}

export async function takeJob(id: string): Promise<Job | null> {
  const key = `job:${id}`;
  const job = (await browser.storage.session.get(key))[key] as Job | undefined;
  return job ?? null;
}
