"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, GlassCard, Input, Notice } from "@/components/ui/primitives";
import type { DevStrings } from "@/i18n/developers";
import { copyText } from "@/lib/core/download";

/** Creates an API key and shows it once. */
export function KeyForm({ s }: { s: DevStrings["key"] }) {
  const [busy, setBusy] = useState(false);
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: form.get("name"), email: form.get("email") }) });
      const data = (await res.json()) as { key?: string };
      if (res.ok && data.key) {
        setKey(data.key);
        setCopied(false);
      } else setError(res.status === 429 ? s.tooMany : res.status === 503 ? s.unavailable : res.status === 400 ? s.invalid : s.failed);
    } catch {
      setError(s.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <GlassCard strong className="space-y-4 p-6" id="key">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">{s.title}</h2>
        <p className="text-sm text-muted">{s.body}</p>
      </div>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label={s.name} htmlFor="key-name">
          <Input id="key-name" name="name" required minLength={2} maxLength={80} placeholder={s.namePlaceholder} autoComplete="organization" />
        </Field>
        <Field label={s.email} htmlFor="key-email">
          <Input id="key-email" name="email" type="email" required maxLength={200} autoComplete="email" />
        </Field>
        <Button type="submit" loading={busy}>{s.create}</Button>
      </form>
      {error && <Notice tone="error">{error}</Notice>}
      {key && (
        <Notice tone="success" title={s.created}>
          <div className="flex flex-wrap items-center gap-2">
            <code className="rounded-lg bg-[var(--line)] px-2 py-1 font-mono text-sm break-all text-fg">{key}</code>
            <Button size="sm" variant="secondary" onClick={async () => setCopied(await copyText(key).then(() => true, () => false))}>
              {copied ? s.copied : s.copy}
            </Button>
          </div>
          <p>{s.once}</p>
        </Notice>
      )}
    </GlassCard>
  );
}
