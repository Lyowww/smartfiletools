"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Button, GlassCard, Notice, Segmented } from "@/components/ui/primitives";
import { Select } from "@/components/ui/select";
import { copyText, downloadBlob } from "@/lib/core/download";
import { recordActivity } from "@/lib/core/history";
import { trackFileProcessed } from "@/lib/gtag";
import { cn } from "@/lib/core/cn";
import { CV_ACCENTS, cvToPlainText, emptyCv, parseCvJson, sampleCv, type CvData, type CvFont, type CvLocale, type CvTemplate } from "@/lib/cv/model";
import { TEMPLATES } from "@/lib/cv/templates";
import { useTx } from "@/i18n/editor-strings";
import { FileDropArea } from "@/components/ui/file-drop-area";
import { useLocale, useT } from "@/i18n/provider";
import { useAi } from "../ai/use-ai";
import { CV_FORMATS, exportCv, type CvFormat } from "@/lib/cv/export";
import { CvAts } from "./cv-ats";
import { CvTailor } from "./cv-tailor";
import { CvAssistant, CvImport } from "./cv-assistant";
import { CvForm } from "./cv-form";
import { CvPreview } from "./cv-preview";
import { PagedPreview } from "./paged-preview";
import { FitSheet } from "./fit-sheet";

const STORAGE_KEY = "sft-cv-v1";
/** The website language the draft was last saved under. */
const SITE_LOCALE_KEY = "sft-cv-site-locale";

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
  const [advert, setAdvert] = useState("");
  const [format, setFormat] = useState<CvFormat>("pdf");
  const [saving, setSaving] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  // Bumped by "New CV" so the panels forget their own state (open entries, job description, AI replies).
  const [draft, setDraft] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const tx = useTx();
  const ai = useAi();
  const importRef = useRef<HTMLInputElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? parseCvJson(saved) : null;
      if (parsed) {
        // A new website language moves the CV to it. Otherwise the choice made in the CV's own switch stays.
        const before = localStorage.getItem(SITE_LOCALE_KEY);
        const locale = before && before !== pageLocale ? pageLocale : parsed.locale;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate draft from localStorage after mount
        setCv({ ...parsed, locale, template: initialTemplate ?? parsed.template });
      }
    } catch {
      /* storage unavailable */
    }
    setLoaded(true);
  }, [initialTemplate, pageLocale]);

  useEffect(() => {
    if (!loaded) return;
    const id = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
        localStorage.setItem(SITE_LOCALE_KEY, pageLocale);
      } catch {
        /* storage full or unavailable */
      }
    }, 400);
    return () => clearTimeout(id);
  }, [cv, loaded, pageLocale]);

  const set = <K extends keyof CvData>(key: K, value: CvData[K]) => setCv((c) => ({ ...c, [key]: value }));
  const hasContent = Boolean(cv.name.trim() || cv.summary.trim() || cv.skills.trim() || cv.experience.some((e) => e.role.trim()));

  function startNew() {
    setCv(emptyCv(cv.locale));
    setDraft((n) => n + 1);
    setAdvert("");
    setConfirmNew(false);
    setGallery(true);
    setTab("edit");
    setCopied(false);
    setImportError(null);
  }

  async function download() {
    if (!sheetRef.current) return;
    setSaving(true);
    setImportError(null);
    try {
      const sheet = sheetRef.current.querySelector<HTMLElement>(".cv-sheet")!;
      for (const file of await exportCv(cv, format, sheet)) downloadBlob(file.blob, file.name);
      recordActivity({ tool: "cv", label: `CV downloaded as ${format.toUpperCase()}` });
      trackFileProcessed("cv-export");
    } catch {
      setImportError(tx("Couldn't create the file. Please try again."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <GlassCard className="no-print relative z-30 flex flex-wrap items-center gap-3 p-3">
        <Segmented<CvLocale> label={t.cv.language} value={cv.locale} onChange={(v) => set("locale", v)} options={[{ value: "en", label: "EN" }, { value: "hy", label: "ՀԱՅ" }, { value: "ru", label: "РУС" }]} />
        <Button variant={gallery ? "primary" : "secondary"} size="sm" icon="grid" onClick={() => setGallery((v) => !v)}>
          {t.cv.templates} ({TEMPLATES.length})
        </Button>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" icon="plus" aria-expanded={confirmNew} onClick={() => setConfirmNew((v) => !v)}>
            {tx("New CV")}
          </Button>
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
          <div className="w-40">
            <Select label={tx("File type")} value={format} onChange={(e) => setFormat(e.target.value as CvFormat)} className="!h-9 !rounded-full font-medium">
              {CV_FORMATS.map((f) => (
                <option key={f} value={f}>{{ pdf: "PDF", docx: "Word (.docx)", png: "PNG", jpg: "JPG", txt: "TXT" }[f]}</option>
              ))}
            </Select>
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={cv.credit} onChange={(e) => set("credit", e.target.checked)} className="size-4 accent-[var(--accent)]" />
            {tx("Show “Made with SmartFileTools” at the bottom")}
          </label>
          <Button size="sm" icon="download" loading={saving} onClick={() => void download()}>
            {tx("Download")}
          </Button>
        </div>
      </GlassCard>
      {confirmNew && (
        <GlassCard className="no-print flex flex-wrap items-center justify-between gap-3 p-4" role="alertdialog" aria-label={tx("Start a new CV?")}>
          <div className="min-w-0">
            <p className="font-semibold">{tx("Start a new CV?")}</p>
            <p className="text-sm text-subtle">{tx("Everything in this one will be cleared. Use Backup first if you want to keep it.")}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" icon="plus" onClick={startNew}>
              {tx("Start new")}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmNew(false)}>
              {tx("Cancel")}
            </Button>
          </div>
        </GlassCard>
      )}
      {importError && <Notice tone="error">{importError}</Notice>}

      <CvImport key={`import-${draft}`} cv={cv} ai={ai} onImport={(next) => { setCv(next); setGallery(false); }} />

      {gallery && <TemplateGallery cv={cv} sampleSource={hasContent ? cv : null} onPick={(id) => set("template", id)} />}

      <GlassCard className="no-print flex flex-wrap items-center gap-x-6 gap-y-3 p-3">
        <div className="flex max-w-full flex-wrap items-center gap-2" role="radiogroup" aria-label={t.cv.accent}>
          <span className="text-xs font-medium text-subtle">{t.cv.accent}</span>
          {CV_ACCENTS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={cv.accent === c} aria-label={c} onClick={() => set("accent", c)} className={cn("size-6 rounded-full ring-offset-2 ring-offset-transparent transition hover:scale-110", cv.accent === c && "ring-2 ring-[var(--fg)]")} style={{ background: c }} />
          ))}
        </div>
        <Segmented<CvFont> label={t.cv.font} value={cv.font} onChange={(v) => set("font", v)} options={[{ value: "sans", label: t.cv.fonts.sans }, { value: "serif", label: t.cv.fonts.serif }, { value: "mono", label: t.cv.fonts.mono }]} />
        <FileDropArea
          fallback={false}
          className="flex items-center gap-2"
          onFiles={async (files) => {
            const f = files.find((x) => x.type.startsWith("image/"));
            if (f) set("photo", await photoToDataUrl(f).catch(() => ""));
          }}
        >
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
        </FileDropArea>
      </GlassCard>

      <div className="no-print lg:hidden">
        <Segmented label="View" value={tab} onChange={setTab} options={[{ value: "edit", label: t.cv.edit }, { value: "preview", label: t.cv.preview }]} />
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <div className={tab === "edit" ? "no-print min-w-0 space-y-4" : "no-print hidden min-w-0 space-y-4 lg:block"}>
          <CvForm key={`form-${draft}`} cv={cv} set={set} setCv={setCv} />
          <CvTailor key={`tailor-${draft}`} cv={cv} ai={ai} advert={advert} setAdvert={setAdvert} onApply={setCv} />
          <CvAts key={`ats-${draft}`} cv={cv} advert={advert} ai={ai} onApply={setCv} />
        </div>
        <div className={cn("min-w-0 space-y-3 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto", tab === "preview" ? "block" : "hidden lg:block")}>
          <CvAssistant key={`assistant-${draft}`} cv={cv} ai={ai} onApply={setCv} />
          <div className="no-print text-xs text-subtle">{tx("Live preview · A4 · The download looks exactly like this.")}</div>
          <PagedPreview cv={cv} source={sheetRef} />
        </div>
      </div>
      {/* A full-size copy that the download is drawn from. */}
      <div ref={sheetRef} aria-hidden inert className="no-print pointer-events-none fixed top-0 left-[-10000px] w-[794px]">
        <CvPreview cv={cv} />
      </div>
      <style>{`@media print { @page { size: A4; margin: 0 } header, footer, nav, .no-print { display: none !important } body { background: #fff !important } main { padding: 0 !important; max-width: none !important } main > div > section:not([aria-label="Tool"]), main > div > header { display: none !important } .cv-frame { box-shadow: none !important; border-radius: 0 !important; break-after: page } .fit-sheet { height: auto !important; overflow: visible !important; width: auto !important } .fit-sheet-inner { transform: none !important; width: 210mm !important } }`}</style>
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
              <div className="pointer-events-none aspect-[794/1123] overflow-hidden rounded-lg bg-white shadow-[0_6px_18px_-8px_rgb(0_0_0/0.35)] ring-1 ring-black/5" aria-hidden>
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
