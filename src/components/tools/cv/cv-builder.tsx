"use client";

import { useEffect, useId, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Icon } from "@/components/ui/icon";
import { Badge, Button, Field, GlassCard, Input, Notice, Segmented, Textarea } from "@/components/ui/primitives";
import { copyText, downloadBlob } from "@/lib/core/download";
import { recordActivity } from "@/lib/core/history";
import { cn } from "@/lib/core/cn";
import { CV_ACCENTS, cvToPlainText, emptyCv, newId, parseCvJson, reviewCv, sampleCv, type CvData, type CvFont, type CvLocale, type CvTemplate } from "@/lib/cv/model";
import { TEMPLATES } from "@/lib/cv/templates";
import { fmt } from "@/i18n/dictionaries";
import { localizeMessage } from "@/i18n/errors";
import { useLocale, useT } from "@/i18n/provider";
import { IconBtn } from "../shared/job";
import { useAi } from "../ai/use-ai";
import { CvPreview } from "./cv-preview";
import { FitSheet } from "./fit-sheet";

const STORAGE_KEY = "sft-cv-v1";

/** Downscale + centre-crop a photo to a small square JPEG so it stays light in localStorage. */
async function photoToDataUrl(file: File): Promise<string> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const size = 320;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const side = Math.min(bmp.width, bmp.height);
  canvas.getContext("2d")!.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
  bmp.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function CvBuilder({ initialTemplate }: { initialTemplate?: CvTemplate }) {
  const t = useT();
  const pageLocale = useLocale();
  const [cv, setCv] = useState<CvData>(() => {
    const base = emptyCv();
    // Fixed ids keep server and client markup identical (random ids would cause a hydration mismatch).
    return { ...base, locale: pageLocale, template: initialTemplate ?? "classic", experience: base.experience.map((e, i) => ({ ...e, id: `exp-init-${i}` })), education: base.education.map((e, i) => ({ ...e, id: `edu-init-${i}` })) };
  });
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [gallery, setGallery] = useState(true);
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? parseCvJson(saved) : null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate draft from localStorage after mount
      if (parsed) setCv(initialTemplate ? { ...parsed, template: initialTemplate } : parsed);
    } catch {
      /* storage unavailable */
    }
    setLoaded(true);
  }, [initialTemplate]);

  useEffect(() => {
    if (!loaded) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
      } catch {
        /* storage full or unavailable */
      }
    }, 400);
    return () => clearTimeout(id);
  }, [cv, loaded]);

  const set = <K extends keyof CvData>(key: K, value: CvData[K]) => setCv((c) => ({ ...c, [key]: value }));
  const issues = reviewCv(cv);
  const hasContent = Boolean(cv.name.trim() || cv.summary.trim() || cv.skills.trim() || cv.experience.some((e) => e.role.trim()));

  function printPdf() {
    recordActivity({ tool: "cv", label: "CV exported to PDF" });
    const prev = document.title;
    document.title = (cv.name || "CV").replace(/[^\p{L}\p{N} _-]/gu, "") + " CV";
    window.print();
    document.title = prev;
  }

  return (
    <div className="space-y-4">
      <GlassCard className="no-print flex flex-wrap items-center gap-3 p-3">
        <Segmented<CvLocale> label={t.cv.language} value={cv.locale} onChange={(v) => set("locale", v)} options={[{ value: "en", label: "EN" }, { value: "hy", label: "ՀԱՅ" }, { value: "ru", label: "РУС" }]} />
        <Button variant={gallery ? "primary" : "secondary"} size="sm" icon="grid" onClick={() => setGallery((v) => !v)}>
          {t.cv.templates} ({TEMPLATES.length})
        </Button>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" icon="copy" onClick={async () => setCopied(await copyText(cvToPlainText(cv)))}>
            {copied ? t.ui.copied : t.cv.copyText}
          </Button>
          <Button variant="secondary" size="sm" icon="download" onClick={() => downloadBlob(new Blob([JSON.stringify(cv, null, 2)], { type: "application/json" }), "cv-backup.json")}>
            {t.cv.backup}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => importRef.current?.click()}>
            {t.cv.restore}
          </Button>
          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              const parsed = f.size < 500_000 ? parseCvJson(await f.text()) : null;
              setImportError(parsed ? null : t.cv.badBackup);
              if (parsed) setCv(parsed);
            }}
          />
          <Button size="sm" icon="download" onClick={printPdf}>
            {t.cv.exportPdf}
          </Button>
        </div>
      </GlassCard>
      {importError && <Notice tone="error">{importError}</Notice>}

      {gallery && <TemplateGallery cv={cv} sampleSource={hasContent ? cv : null} onPick={(id) => set("template", id)} />}

      <GlassCard className="no-print flex flex-wrap items-center gap-x-6 gap-y-3 p-3">
        <div className="flex items-center gap-2" role="radiogroup" aria-label={t.cv.accent}>
          <span className="text-xs font-medium text-subtle">{t.cv.accent}</span>
          {CV_ACCENTS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={cv.accent === c} aria-label={c} onClick={() => set("accent", c)} className={cn("size-6 rounded-full ring-offset-2 ring-offset-transparent transition hover:scale-110", cv.accent === c && "ring-2 ring-[var(--fg)]")} style={{ background: c }} />
          ))}
        </div>
        <Segmented<CvFont> label={t.cv.font} value={cv.font} onChange={(v) => set("font", v)} options={[{ value: "sans", label: t.cv.fonts.sans }, { value: "serif", label: t.cv.fonts.serif }, { value: "mono", label: t.cv.fonts.mono }]} />
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" icon="camera" onClick={() => photoRef.current?.click()}>
            {cv.photo ? t.cv.photo : t.cv.addPhoto}
          </Button>
          {cv.photo && (
            <Button size="sm" variant="ghost" onClick={() => set("photo", "")}>
              {t.cv.removePhoto}
            </Button>
          )}
          <input
            ref={photoRef}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) set("photo", await photoToDataUrl(f).catch(() => ""));
            }}
          />
        </div>
      </GlassCard>

      <div className="no-print lg:hidden">
        <Segmented label="View" value={tab} onChange={setTab} options={[{ value: "edit", label: t.cv.edit }, { value: "preview", label: t.cv.preview }]} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={tab === "edit" ? "no-print space-y-4" : "no-print hidden space-y-4 lg:block"}>
          <CvForm cv={cv} set={set} setCv={setCv} />
          {issues.length > 0 && (
            <GlassCard className="space-y-2 p-5">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Icon name="info" className="size-4 text-accent" /> {t.cv.suggestions} <Badge>{issues.length}</Badge>
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
                {issues.map((i) => (
                  <li key={i.field + i.message}>{localizeMessage(i.message, t)}</li>
                ))}
              </ul>
            </GlassCard>
          )}
        </div>
        <div className={tab === "preview" ? "block" : "hidden lg:block"}>
          <div className="no-print mb-2 text-xs text-subtle">{t.cv.livePreview}</div>
          <div className="cv-frame overflow-hidden rounded-2xl shadow-[var(--shadow)] ring-1 ring-[var(--line)] lg:sticky lg:top-24">
            <FitSheet>
              <CvPreview cv={cv} />
            </FitSheet>
          </div>
        </div>
      </div>
      <style>{`@media print { @page { size: A4; margin: 0 } header, footer, nav, .no-print { display: none !important } body { background: #fff !important } main { padding: 0 !important; max-width: none !important } main > div > section:not([aria-label="Tool"]), main > div > header { display: none !important } .cv-frame { box-shadow: none !important; border-radius: 0 !important; overflow: visible !important } .fit-sheet { height: auto !important; overflow: visible !important; width: auto !important } .fit-sheet-inner { transform: none !important; width: 210mm !important } .cv-sheet { width: 210mm !important } }`}</style>
    </div>
  );
}

function TemplateGallery({ cv, sampleSource, onPick }: { cv: CvData; sampleSource: CvData | null; onPick: (id: CvTemplate) => void }) {
  const t = useT();
  const items = useMemo(
    () =>
      TEMPLATES.map((def) => ({
        def,
        data: sampleSource && sampleSource.name.trim() ? { ...sampleSource, template: def.id } : sampleCv(cv.locale, def.id, cv.accent, cv.font),
      })),
    [cv.locale, cv.accent, cv.font, sampleSource],
  );
  return (
    <GlassCard className="no-print space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{t.cv.chooseTemplate}</h3>
        <span className="free-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold">
          <Icon name="sparkles" className="size-3.5" /> {t.cv.allFree}
        </span>
      </div>
      <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2" role="radiogroup" aria-label={t.cv.template}>
        {items.map(({ def, data }) => {
          const active = cv.template === def.id;
          return (
            <button
              key={def.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onPick(def.id)}
              className={cn("group w-[150px] shrink-0 snap-start rounded-2xl p-2 text-left transition hover:-translate-y-1", active ? "bg-accent-soft ring-2 ring-[var(--accent)]" : "hover:bg-accent-soft/60")}
            >
              <div className="pointer-events-none overflow-hidden rounded-lg bg-white shadow-[0_6px_18px_-8px_rgb(0_0_0/0.35)] ring-1 ring-black/5" aria-hidden>
                <FitSheet scale={134 / 794}>
                  <CvPreview cv={data} />
                </FitSheet>
              </div>
              <p className="mt-2 flex items-center justify-between text-sm font-semibold">
                {def.name}
                {def.atsSafe && <span className="rounded-full bg-[color-mix(in_oklab,var(--success)_16%,transparent)] px-1.5 py-0.5 text-[9px] font-bold text-success uppercase" title={t.cv.atsSafe}>ATS</span>}
              </p>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}

function CvForm({ cv, set, setCv }: { cv: CvData; set: <K extends keyof CvData>(k: K, v: CvData[K]) => void; setCv: Dispatch<SetStateAction<CvData>> }) {
  const t = useT();
  const id = useId();
  const f = (name: string) => `${id}-${name}`;
  const ai = useAi();

  return (
    <>
      <GlassCard className="grid gap-4 p-5 sm:grid-cols-2">
        <Field label={t.cv.fullName} htmlFor={f("name")}>
          <Input id={f("name")} value={cv.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" />
        </Field>
        <Field label={t.cv.headline} htmlFor={f("title")}>
          <Input id={f("title")} value={cv.title} onChange={(e) => set("title", e.target.value)} placeholder="Frontend Developer" />
        </Field>
        <Field label={t.cv.email} htmlFor={f("email")}>
          <Input id={f("email")} type="email" value={cv.email} onChange={(e) => set("email", e.target.value)} autoComplete="email" />
        </Field>
        <Field label={t.cv.phone} htmlFor={f("phone")}>
          <Input id={f("phone")} type="tel" value={cv.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="tel" />
        </Field>
        <Field label={t.cv.location} htmlFor={f("loc")}>
          <Input id={f("loc")} value={cv.location} onChange={(e) => set("location", e.target.value)} placeholder="Yerevan, Armenia" />
        </Field>
        <Field label={t.cv.links} htmlFor={f("links")} hint={t.cv.commaSeparated}>
          <Input id={f("links")} value={cv.links} onChange={(e) => set("links", e.target.value)} placeholder="linkedin.com/in/…, github.com/…" />
        </Field>
        <div className="sm:col-span-2">
          <Field label={t.cv.summary} htmlFor={f("summary")} hint={t.cv.summaryHint}>
            <Textarea id={f("summary")} value={cv.summary} onChange={(e) => set("summary", e.target.value)} />
          </Field>
          {ai.status?.configured && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                icon="sparkles"
                loading={ai.state.status === "running"}
                disabled={cv.summary.trim().length < 20 || (ai.status?.remaining ?? 0) <= 0}
                onClick={() => void ai.call({ feature: "cv_improve", section: "summary", text: cv.summary, language: cv.locale === "hy" ? "Armenian" : cv.locale === "ru" ? "Russian" : "English" })}
              >
                {t.cv.improveAi}
              </Button>
              <span className="text-xs text-subtle">{fmt(t.cv.aiLeft, { n: ai.status.remaining })}</span>
            </div>
          )}
          {ai.state.status === "done" && (
            <GlassCard strong className="mt-3 space-y-2 p-4">
              <p className="text-sm whitespace-pre-wrap">{ai.state.text}</p>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => { if (ai.state.status === "done") set("summary", ai.state.text); ai.reset(); }}>
                  {t.cv.useThis}
                </Button>
                <Button size="sm" variant="ghost" onClick={ai.reset}>
                  {t.cv.dismiss}
                </Button>
              </div>
            </GlassCard>
          )}
          {ai.state.status === "error" && <Notice tone="error" className="mt-3">{ai.state.message}</Notice>}
        </div>
      </GlassCard>

      <GlassCard className="space-y-4 p-5">
        <h3 className="font-semibold">{t.cv.experience}</h3>
        {cv.experience.map((e, i) => (
          <div key={e.id} className="space-y-3 rounded-3xl bg-[var(--line)] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-subtle">{fmt(t.cv.role, { n: i + 1 })}</span>
              <IconBtn label={t.cv.removeRole} icon="trash" onClick={() => setCv((c) => ({ ...c, experience: c.experience.filter((x) => x.id !== e.id) }))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["role", "company", "location", "start", "end"] as const).map((k) => (
                <Field key={k} label={{ role: t.cv.jobTitle, company: t.cv.company, location: t.cv.location, start: t.cv.start, end: t.cv.endPresent }[k]} htmlFor={f(`${e.id}-${k}`)}>
                  <Input id={f(`${e.id}-${k}`)} value={e[k]} placeholder={k === "start" ? "2024" : undefined} onChange={(ev) => setCv((c) => ({ ...c, experience: c.experience.map((x) => (x.id === e.id ? { ...x, [k]: ev.target.value } : x)) }))} />
                </Field>
              ))}
            </div>
            <Field label={t.cv.achievements} htmlFor={f(`${e.id}-b`)}>
              <Textarea id={f(`${e.id}-b`)} value={e.bullets} onChange={(ev) => setCv((c) => ({ ...c, experience: c.experience.map((x) => (x.id === e.id ? { ...x, bullets: ev.target.value } : x)) }))} placeholder={"Built …\nReduced … by 30%"} />
            </Field>
          </div>
        ))}
        <Button variant="secondary" size="sm" icon="plus" onClick={() => setCv((c) => ({ ...c, experience: [...c.experience, { id: newId("exp"), role: "", company: "", location: "", start: "", end: "", bullets: "" }] }))}>
          {t.cv.addRole}
        </Button>
      </GlassCard>

      <GlassCard className="space-y-4 p-5">
        <h3 className="font-semibold">{t.cv.education}</h3>
        {cv.education.map((e, i) => (
          <div key={e.id} className="space-y-3 rounded-3xl bg-[var(--line)] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-subtle">{fmt(t.cv.entry, { n: i + 1 })}</span>
              <IconBtn label={t.cv.removeEdu} icon="trash" onClick={() => setCv((c) => ({ ...c, education: c.education.filter((x) => x.id !== e.id) }))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(["degree", "school", "start", "end"] as const).map((k) => (
                <Field key={k} label={{ degree: t.cv.degree, school: t.cv.school, start: t.cv.start, end: t.cv.end }[k]} htmlFor={f(`${e.id}-${k}`)}>
                  <Input id={f(`${e.id}-${k}`)} value={e[k]} onChange={(ev) => setCv((c) => ({ ...c, education: c.education.map((x) => (x.id === e.id ? { ...x, [k]: ev.target.value } : x)) }))} />
                </Field>
              ))}
            </div>
            <Field label={t.cv.details} htmlFor={f(`${e.id}-d`)}>
              <Input id={f(`${e.id}-d`)} value={e.details} onChange={(ev) => setCv((c) => ({ ...c, education: c.education.map((x) => (x.id === e.id ? { ...x, details: ev.target.value } : x)) }))} />
            </Field>
          </div>
        ))}
        <Button variant="secondary" size="sm" icon="plus" onClick={() => setCv((c) => ({ ...c, education: [...c.education, { id: newId("edu"), degree: "", school: "", start: "", end: "", details: "" }] }))}>
          {t.cv.addEdu}
        </Button>
      </GlassCard>

      <GlassCard className="grid gap-4 p-5 sm:grid-cols-2">
        <Field label={t.cv.skills} htmlFor={f("skills")} hint={t.cv.commaSeparated}>
          <Textarea id={f("skills")} value={cv.skills} onChange={(e) => set("skills", e.target.value)} className="min-h-20" />
        </Field>
        <Field label={t.cv.languages} htmlFor={f("langs")} hint={t.cv.languagesHint}>
          <Textarea id={f("langs")} value={cv.languages} onChange={(e) => set("languages", e.target.value)} className="min-h-20" />
        </Field>
      </GlassCard>
    </>
  );
}
