"use client";

import { useId, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { Icon } from "@/components/ui/icon";
import { Button, Field, GlassCard, Input, Notice, Textarea } from "@/components/ui/primitives";
import { useTx } from "@/i18n/editor-strings";
import { fmt } from "@/i18n/dictionaries";
import { useT } from "@/i18n/provider";
import { cn } from "@/lib/core/cn";
import { moveItems } from "@/lib/core/reorder";
import { DEGREES, listItems, newId, splitDegree, type CvData, type CvLocale } from "@/lib/cv/model";
import { useAi } from "../ai/use-ai";
import { IconBtn } from "../shared/job";
import { useSortable } from "../shared/use-sortable";
import { DatePicker } from "./date-picker";
import { LanguageList, PointList, TagList } from "./list-fields";
import { Section } from "./section";

/** Entry cards that open and close, can be reordered by dragging their title bar or with the arrows, and removed. */
function Cards<T extends { id: string }>({ group, items, onChange, title, removeLabel, children }: { group: string; items: T[]; onChange: (next: T[]) => void; title: (item: T, i: number) => string; removeLabel: string; children: (item: T, patch: (p: Partial<T>) => void) => ReactNode }) {
  const tx = useTx();
  const { drag, item } = useSortable((from, to) => onChange(moveItems(items, [from], to)));
  const move = (i: number, to: number) => onChange(moveItems(items, [i], to));
  // Until the user chooses, a single entry is open and a longer list is closed.
  const [openId, setOpenId] = useState<string | null>();
  const ids = items.map((x) => x.id);
  const [known, setKnown] = useState(ids);
  if (known.join() !== ids.join()) {
    setKnown(ids);
    // A newly added entry opens by itself.
    const added = ids.filter((x) => !known.includes(x));
    if (added.length === 1 && known.every((x) => ids.includes(x))) setOpenId(added[0]);
  }
  const pressed = useRef({ x: 0, y: 0 });
  return items.map((entry, i) => {
    const open = openId === undefined ? items.length === 1 : openId === entry.id;
    const toggle = () => setOpenId(open ? null : entry.id);
    const { onPointerDown, onDragStart, ...target } = item(i, group);
    return (
      <div key={entry.id} {...target} className={cn("space-y-3 rounded-3xl bg-[var(--line)] p-4 transition", drag?.from === i && "scale-[0.98] opacity-50", drag && drag.over === i && drag.from !== i && "outline outline-2 outline-dashed outline-[var(--accent)]")}>
        <div className="flex items-center gap-1">
          <div
            onPointerDown={(e) => {
              pressed.current = { x: e.clientX, y: e.clientY };
              onPointerDown(e);
            }}
            onClick={(e) => Math.hypot(e.clientX - pressed.current.x, e.clientY - pressed.current.y) <= 6 && toggle()}
            onDragStart={onDragStart}
            title={tx("Drag to reorder")}
            className="flex min-w-0 flex-1 cursor-grab select-none items-center gap-2 py-1"
          >
            <span aria-hidden className="text-subtle">⠿</span>
            <span className="truncate text-sm font-medium">{title(entry, i)}</span>
          </div>
          {items.length > 1 && (
            <>
              <IconBtn label={tx("Move up")} icon="arrow-up" disabled={i === 0} onClick={() => move(i, i - 1)} />
              <IconBtn label={tx("Move down")} icon="arrow-down" disabled={i === items.length - 1} onClick={() => move(i, i + 1)} />
            </>
          )}
          <IconBtn label={removeLabel} icon="trash" onClick={() => onChange(items.filter((x) => x.id !== entry.id))} />
          <button type="button" aria-expanded={open} aria-label={`${tx(open ? "Close" : "Open")}: ${title(entry, i)}`} className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-accent-soft" onClick={toggle}>
            <Icon name="chevron-down" className={cn("size-4 transition-transform", open && "rotate-180")} />
          </button>
        </div>
        <div hidden={!open} className="space-y-3">
          {children(entry, (p) => onChange(items.map((x) => (x.id === entry.id ? { ...x, ...p } : x))))}
        </div>
      </div>
    );
  });
}

function DegreeFields({ id, value, locale, onChange }: { id: string; value: string; locale: CvLocale; onChange: (v: string) => void }) {
  const t = useT();
  const tx = useTx();
  const listed = splitDegree(value, locale);
  const [own, setOwn] = useState(false);
  const custom = own || (!listed && value !== "");
  return (
    <>
      <Field label={t.cv.degree} htmlFor={id}>
        <select
          id={id}
          value={custom ? "custom" : (listed?.degree ?? "")}
          onChange={(e) => {
            const next = e.target.value;
            setOwn(next === "custom");
            if (next !== "custom") onChange(next && listed?.field ? `${next}, ${listed.field}` : next);
          }}
          className="glass h-11 w-full rounded-2xl px-3 text-[15px]"
        >
          <option value="">{tx("Choose…")}</option>
          {DEGREES[locale].map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
          <option value="custom">{tx("Custom…")}</option>
        </select>
      </Field>
      {custom ? (
        <Field label={tx("Your own wording")} htmlFor={`${id}-own`}>
          <Input id={`${id}-own`} value={value} onChange={(e) => onChange(e.target.value)} />
        </Field>
      ) : (
        <Field label={tx("Field of study")} htmlFor={`${id}-field`}>
          <Input id={`${id}-field`} value={listed?.field ?? ""} disabled={!listed} placeholder={tx("e.g. Computer Science")} onChange={(e) => listed && onChange(e.target.value ? `${listed.degree}, ${e.target.value}` : listed.degree)} />
        </Field>
      )}
    </>
  );
}

export function CvForm({ cv, set, setCv }: { cv: CvData; set: <K extends keyof CvData>(k: K, v: CvData[K]) => void; setCv: Dispatch<SetStateAction<CvData>> }) {
  const t = useT();
  const tx = useTx();
  const id = useId();
  const f = (name: string) => `${id}-${name}`;
  const ai = useAi();
  const language = cv.locale === "hy" ? "Armenian" : cv.locale === "ru" ? "Russian" : "English";
  const examples = [tx("e.g. Launched a new checkout that raised sales by 18%"), tx("e.g. Led a team of 4 and delivered the project 2 weeks early"), tx("e.g. Cut report time from 2 days to 2 hours")];
  const pointHint = tx("One achievement per box: what you did and what changed. Press Enter for the next one.");
  const [section, setSection] = useState<string | null>("personal");
  const category = (name: string) => ({ open: section === name, onToggle: () => setSection((s) => (s === name ? null : name)) });
  const names = (list: string[]) => list.filter(Boolean).join(" · ") || tx("Nothing yet");
  const addSection = (title: string) => setCv((c) => ({ ...c, sections: [...c.sections, { id: newId("sec"), title, items: "" }] }));

  return (
    <>
      <Section title={tx("Personal details")} summary={names([cv.name, cv.title, cv.email])} {...category("personal")}>
        <div className="grid gap-4 sm:grid-cols-2">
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
        <div className="sm:col-span-2">
          <Field label={t.cv.location} htmlFor={f("loc")}>
            <Input id={f("loc")} value={cv.location} onChange={(e) => set("location", e.target.value)} placeholder="Yerevan, Armenia" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <TagList label={t.cv.links} hint={tx("Type one and press Enter.")} value={cv.links} onChange={(v) => set("links", v)} placeholder="linkedin.com/in/…" />
        </div>
        <div className="sm:col-span-2">
          <Field label={t.cv.summary} htmlFor={f("summary")} hint={t.cv.summaryHint}>
            <Textarea id={f("summary")} value={cv.summary} onChange={(e) => set("summary", e.target.value)} />
          </Field>
          {ai.status?.configured && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button size="sm" variant="secondary" icon="sparkles" loading={ai.state.status === "running"} disabled={cv.summary.trim().length < 20 || (ai.status?.remaining ?? 0) <= 0} onClick={() => void ai.call({ feature: "cv_improve", section: "summary", text: cv.summary, language })}>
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
        </div>
      </Section>

      <Section title={t.cv.experience} summary={names(cv.experience.map((e) => e.role || e.company))} {...category("experience")}>
        <div className="space-y-4">
        <Cards group="cv-exp" items={cv.experience} onChange={(v) => set("experience", v)} title={(e, i) => [e.role, e.company].filter(Boolean).join(" · ") || fmt(t.cv.role, { n: i + 1 })} removeLabel={t.cv.removeRole}>
          {(e, patch) => (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                {(["role", "company", "location"] as const).map((k) => (
                  <div key={k} className={k === "location" ? "sm:col-span-2" : undefined}>
                    <Field label={{ role: t.cv.jobTitle, company: t.cv.company, location: t.cv.location }[k]} htmlFor={f(`${e.id}-${k}`)}>
                      <Input id={f(`${e.id}-${k}`)} value={e[k]} onChange={(ev) => patch({ [k]: ev.target.value })} />
                    </Field>
                  </div>
                ))}
                <Field label={t.cv.start} htmlFor={f(`${e.id}-start`)}>
                  <DatePicker id={f(`${e.id}-start`)} value={e.start} locale={cv.locale} onChange={(v) => patch({ start: v })} />
                </Field>
                <Field label={t.cv.end} htmlFor={f(`${e.id}-end`)}>
                  <DatePicker id={f(`${e.id}-end`)} value={e.end} locale={cv.locale} onChange={(v) => patch({ end: v })} present={tx("Present")} />
                </Field>
              </div>
              <PointList label={tx("Achievements")} hint={pointHint} value={e.bullets} onChange={(v) => patch({ bullets: v })} examples={examples} add={tx("Add achievement")} group={`pt-${e.id}`} />
            </>
          )}
        </Cards>
        <Button variant="secondary" size="sm" icon="plus" onClick={() => setCv((c) => ({ ...c, experience: [...c.experience, { id: newId("exp"), role: "", company: "", location: "", start: "", end: "", bullets: "" }] }))}>
          {t.cv.addRole}
        </Button>
        </div>
      </Section>

      <Section title={t.cv.education} summary={names(cv.education.map((e) => e.school || e.degree))} {...category("education")}>
        <div className="space-y-4">
        <Cards group="cv-edu" items={cv.education} onChange={(v) => set("education", v)} title={(e, i) => [e.degree, e.school].filter(Boolean).join(" · ") || fmt(t.cv.entry, { n: i + 1 })} removeLabel={t.cv.removeEdu}>
          {(e, patch) => (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <DegreeFields id={f(`${e.id}-degree`)} value={e.degree} locale={cv.locale} onChange={(v) => patch({ degree: v })} />
                <Field label={t.cv.school} htmlFor={f(`${e.id}-school`)}>
                  <Input id={f(`${e.id}-school`)} value={e.school} onChange={(ev) => patch({ school: ev.target.value })} />
                </Field>
                <Field label={t.cv.start} htmlFor={f(`${e.id}-start`)}>
                  <DatePicker id={f(`${e.id}-start`)} value={e.start} locale={cv.locale} onChange={(v) => patch({ start: v })} />
                </Field>
                <Field label={t.cv.end} htmlFor={f(`${e.id}-end`)}>
                  <DatePicker id={f(`${e.id}-end`)} value={e.end} locale={cv.locale} onChange={(v) => patch({ end: v })} />
                </Field>
              </div>
              <PointList label={t.cv.details} value={e.details} onChange={(v) => patch({ details: v })} examples={[tx("e.g. Graduated with honours"), tx("e.g. Thesis about …")]} add={tx("Add detail")} group={`pt-${e.id}`} />
            </>
          )}
        </Cards>
        <Button variant="secondary" size="sm" icon="plus" onClick={() => setCv((c) => ({ ...c, education: [...c.education, { id: newId("edu"), degree: "", school: "", start: "", end: "", details: "" }] }))}>
          {t.cv.addEdu}
        </Button>
        </div>
      </Section>

      <Section title={`${t.cv.skills} · ${t.cv.languages}`} summary={names([...listItems(cv.skills), ...listItems(cv.languages)])} {...category("skills")}>
        <div className="space-y-6">
        <TagList label={t.cv.skills} hint={tx("Type a skill and press Enter. Drag to reorder.")} value={cv.skills} onChange={(v) => set("skills", v)} placeholder={tx("e.g. Project management")} suggestions={[tx("Teamwork"), tx("Communication"), "Microsoft Excel", tx("Problem solving")]} />
        <LanguageList label={t.cv.languages} value={cv.languages} locale={cv.locale} onChange={(v) => set("languages", v)} />
        </div>
      </Section>

      <Section title={tx("More sections")} summary={names(cv.sections.map((s) => s.title))} {...category("more")}>
        <div className="space-y-4">
        <Cards group="cv-sec" items={cv.sections} onChange={(v) => set("sections", v)} title={(s) => s.title || tx("New section")} removeLabel={tx("Remove section")}>
          {(s, patch) => (
            <>
              <Field label={tx("Section title")} htmlFor={f(`${s.id}-title`)}>
                <Input id={f(`${s.id}-title`)} value={s.title} onChange={(ev) => patch({ title: ev.target.value })} />
              </Field>
              <PointList label={tx("Points")} value={s.items} onChange={(v) => patch({ items: v })} examples={[tx("e.g. Name, what it is, year")]} add={tx("Add point")} group={`pt-${s.id}`} />
            </>
          )}
        </Cards>
        <div className="flex flex-wrap gap-2">
          {[tx("Projects"), tx("Certificates"), tx("Courses"), tx("Awards"), tx("Volunteering"), tx("Interests")].map((name) => (
            <Button key={name} size="sm" variant="secondary" icon="plus" onClick={() => addSection(name)}>{name}</Button>
          ))}
          <Button size="sm" variant="ghost" icon="plus" onClick={() => addSection("")}>{tx("Your own")}</Button>
        </div>
        </div>
      </Section>
    </>
  );
}
