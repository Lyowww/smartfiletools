"use client";

import { useCallback, useEffect, useState } from "react";
import { localizeMessage } from "@/i18n/errors";
import { useT } from "@/i18n/provider";
import { trackFileProcessed } from "@/lib/gtag";

export interface AiStatus {
  configured: boolean;
  plan: "anonymous" | "free" | "pro";
  signedIn: boolean;
  limit: number;
  remaining: number;
  maxInputChars: number;
  examAi: boolean;
}

export type AiState =
  | { status: "idle" }
  | { status: "running" }
  | { status: "done"; text: string; model: string }
  | { status: "error"; code: string; message: string };

/** Client hook for /api/ai with status/quota awareness. */
export function useAi() {
  const t = useT();
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [state, setState] = useState<AiState>({ status: "idle" });

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/ai/status", { cache: "no-store" });
      if (res.ok) setStatus((await res.json()) as AiStatus);
    } catch {
      /* status is optional */
    }
  }, []);

  useEffect(() => {
    let off = false;
    fetch("/api/ai/status", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<AiStatus>) : null))
      .then((json) => {
        if (json && !off) setStatus(json);
      })
      .catch(() => {
        /* status is optional */
      });
    return () => {
      off = true;
    };
  }, []);

  const request = useCallback(async (body: Record<string, unknown>): Promise<Extract<AiState, { status: "done" | "error" }>> => {
    try {
      const res = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = (await res.json().catch(() => ({}))) as { text?: string; model?: string; error?: string; message?: string; remaining?: number };
      if (!res.ok || !json.text) {
        return { status: "error", code: json.error ?? String(res.status), message: localizeMessage(json.message ?? "AI is temporarily unavailable.", t) };
      }
      trackFileProcessed(`ai-${String(body.feature)}`);
      if (typeof json.remaining === "number") setStatus((s) => (s ? { ...s, remaining: json.remaining! } : s));
      return { status: "done", text: json.text, model: json.model ?? "" };
    } catch {
      return { status: "error", code: "network", message: localizeMessage("Couldn't reach the server. Check your connection.", t) };
    }
  }, [t]);

  const call = useCallback(
    async (body: Record<string, unknown>) => {
      setState({ status: "running" });
      setState(await request(body));
    },
    [request],
  );

  return { status, state, call, request, reset: () => setState({ status: "idle" }), refresh };
}
