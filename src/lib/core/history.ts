/**
 * Local activity history (metadata only — never file contents). Used by the dashboard when the
 * visitor isn't signed in. Stored in localStorage with try/catch because storage can be unavailable.
 */
import { eventForTool } from "@/lib/stats/events";

export interface ActivityItem {
  id: string;
  tool: string;
  label: string;
  fileName?: string;
  at: number;
}

const KEY = "sft-activity";
const MAX = 50;

export function readActivity(): ActivityItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as ActivityItem[]) : [];
    return Array.isArray(list) ? list.filter((x) => typeof x?.tool === "string" && typeof x?.at === "number") : [];
  } catch {
    return [];
  }
}

/** Anonymous aggregate counter (event type only — no file names, text or identifiers). */
function countEvent(tool: string) {
  const event = eventForTool(tool);
  if (!event || typeof fetch === "undefined") return;
  void fetch("/api/stats", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event, tool, locale: typeof document === "undefined" ? "" : document.documentElement.lang.slice(0, 2) }), keepalive: true }).catch(() => undefined);
}

export function recordActivity(item: Omit<ActivityItem, "id" | "at">) {
  countEvent(item.tool);
  try {
    const next = [{ ...item, id: Math.random().toString(36).slice(2), at: Date.now() }, ...readActivity()].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function clearActivity() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
