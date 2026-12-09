import type { CSSProperties, ReactNode } from "react";
import { bulletLines, CV_LABELS, dateRange, filledSections, listItems, type CvData, type CvFont } from "@/lib/cv/model";
import { getTemplate } from "@/lib/cv/templates";

/**
 * Print-ready CV rendering for 12 templates. Fixed A4 width (794px) with fixed light colours so it prints
 * identically in dark mode. Single-column templates keep real text and standard headings (ATS-friendly).
 */
const FONTS: Record<CvFont, string> = {
  sans: "var(--font-inter), var(--font-armenian), Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', var(--font-armenian), serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, var(--font-armenian), monospace",
};

const INK = "#1b1d29";
const MUTED = "#575c70";
const tint = (accent: string, pct: number) => `color-mix(in srgb, ${accent} ${pct}%, white)`;

interface Data {
  cv: CvData;
  L: (typeof CV_LABELS)["en"];
  exp: CvData["experience"];
  edu: CvData["education"];
  contact: string[];
  links: string[];
  skills: string[];
  langs: string[];
  accent: string;
}

function Photo({ src, size, ring }: { src: string; size: number; ring?: string }) {
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element -- local data URL, not optimisable
  return <img src={src} alt="" width={size} height={size} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: ring ? `3px solid ${ring}` : undefined }} />;
}

function Heading({ children, style, accent, variant = "rule" }: { children: ReactNode; style?: CSSProperties; accent: string; variant?: "rule" | "caps" | "serif" | "center" | "light" | "bar" }) {
  const base: CSSProperties = { fontSize: "10.5pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", margin: "18px 0 8px", ...style };
  if (variant === "rule") Object.assign(base, { color: accent, borderBottom: `1.5px solid ${tint(accent, 35)}`, paddingBottom: 3 });
  if (variant === "caps") Object.assign(base, { color: accent, letterSpacing: "0.2em", fontWeight: 600, fontSize: "9.5pt" });
  if (variant === "serif") Object.assign(base, { color: INK, borderBottom: "1px solid #c9ccd6", paddingBottom: 3, fontFamily: FONTS.serif });
  if (variant === "center") Object.assign(base, { color: INK, textAlign: "center", fontFamily: FONTS.serif, letterSpacing: "0.18em", display: "flex", alignItems: "center", gap: 12 });
  if (variant === "light") Object.assign(base, { color: "#fff", borderBottom: "1px solid rgb(255 255 255 / 0.3)", paddingBottom: 3, marginTop: 20, fontSize: "9.5pt" });
  if (variant === "bar") Object.assign(base, { color: accent, borderLeft: `4px solid ${accent}`, paddingLeft: 8 });
  return (
    <div style={base}>
      {variant === "center" && <span style={{ flex: 1, height: 1, background: "#c9ccd6" }} />}
      {children}
      {variant === "center" && <span style={{ flex: 1, height: 1, background: "#c9ccd6" }} />}
    </div>
  );
}

function Experience({ d, timeline }: { d: Data; timeline?: boolean }) {
  return (
    <div style={{ display: "grid", gap: 12, ...(timeline ? { borderLeft: `2px solid ${tint(d.accent, 40)}`, marginLeft: 5, paddingLeft: 18 } : {}) }}>
      {d.exp.map((e) => (
        <div key={e.id} style={{ breakInside: "avoid", position: "relative" }}>
          {timeline && <span style={{ position: "absolute", left: -25, top: 5, width: 10, height: 10, borderRadius: "50%", background: d.accent, boxShadow: "0 0 0 3px #fff" }} />}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "2px 16px", alignItems: "baseline" }}>
            <p style={{ fontWeight: 700 }}>
              {e.role}
              {e.company && <span style={{ fontWeight: 500, color: MUTED }}>, {e.company}</span>}
              {e.location && <span style={{ fontWeight: 400, color: MUTED }}>, {e.location}</span>}
            </p>
            <p style={{ fontSize: "9pt", color: MUTED, whiteSpace: "nowrap" }}>{dateRange(e.start, e.end, d.cv.locale)}</p>
          </div>
          {bulletLines(e.bullets).length > 0 && (
            <ul style={{ margin: "4px 0 0", paddingLeft: 18, listStyle: "disc", display: "grid", gap: 2 }}>
              {bulletLines(e.bullets).map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

function Points({ items, color }: { items: string[]; color?: string }) {
  return (
    <ul style={{ margin: "4px 0 0", paddingLeft: 18, listStyle: "disc", display: "grid", gap: 2, color }}>
      {items.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  );
}

function Extra({ d, variant }: { d: Data; variant: "rule" | "caps" | "serif" | "center" | "bar" }) {
  return filledSections(d.cv).map((s) => (
    <section key={s.id}>
      <Heading accent={d.accent} variant={variant}>{s.title}</Heading>
      <Points items={bulletLines(s.items)} />
    </section>
  ));
}

function Education({ d }: { d: Data }) {
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {d.edu.map((e) => (
        <div key={e.id} style={{ breakInside: "avoid" }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "2px 16px", alignItems: "baseline" }}>
            <p style={{ fontWeight: 700 }}>
              {e.degree}
              {e.school && <span style={{ fontWeight: 500, color: MUTED }}>, {e.school}</span>}
            </p>
            <p style={{ fontSize: "9pt", color: MUTED }}>{dateRange(e.start, e.end, d.cv.locale)}</p>
          </div>
          {bulletLines(e.details).length === 1 && <p style={{ color: MUTED, marginTop: 2 }}>{bulletLines(e.details)[0]}</p>}
          {bulletLines(e.details).length > 1 && <Points items={bulletLines(e.details)} color={MUTED} />}
        </div>
      ))}
    </div>
  );
}

function Chips({ items, accent, dark }: { items: string[]; accent: string; dark?: boolean }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
      {items.map((s, i) => (
        <span key={i} style={{ fontSize: "9pt", padding: "2px 8px", borderRadius: 999, background: dark ? "rgb(255 255 255 / 0.14)" : tint(accent, 12), color: dark ? "#fff" : INK }}>
          {s}
        </span>
      ))}
    </div>
  );
}

/** Sections shared by the single-column layouts. */
function Body({ d, variant, timeline, chips }: { d: Data; variant: "rule" | "caps" | "serif" | "center" | "bar"; timeline?: boolean; chips?: boolean }) {
  const { cv, L, accent } = d;
  const H = (text: string) => <Heading accent={accent} variant={variant}>{text}</Heading>;
  return (
    <>
      {cv.summary.trim() && (
        <section>
          {H(L.summary)}
          <p>{cv.summary.trim()}</p>
        </section>
      )}
      {d.exp.length > 0 && (
        <section>
          {H(L.experience)}
          <Experience d={d} timeline={timeline} />
        </section>
      )}
      {d.edu.length > 0 && (
        <section>
          {H(L.education)}
          <Education d={d} />
        </section>
      )}
      {d.skills.length > 0 && (
        <section>
          {H(L.skills)}
          {chips ? <Chips items={d.skills} accent={accent} /> : <p>{d.skills.join(", ")}</p>}
        </section>
      )}
      {d.langs.length > 0 && (
        <section>
          {H(L.languages)}
          <p>{d.langs.join(", ")}</p>
        </section>
      )}
      <Extra d={d} variant={variant} />
    </>
  );
}

function ContactLines({ d, color, size = "9.5pt" }: { d: Data; color: string; size?: string }) {
  return (
    <ul style={{ display: "grid", gap: 4, fontSize: size, color, wordBreak: "break-word" }}>
      {[...d.contact, ...d.links].map((c, i) => (
        <li key={i}>{c}</li>
      ))}
    </ul>
  );
}

export function CvPreview({ cv }: { cv: CvData }) {
  const def = getTemplate(cv.template) ?? getTemplate("classic")!;
  const accent = cv.accent || "#4f46e5";
  const d: Data = {
    cv,
    L: CV_LABELS[cv.locale],
    exp: cv.experience.filter((e) => e.role.trim() || e.company.trim()),
    edu: cv.education.filter((e) => e.degree.trim() || e.school.trim()),
    contact: [cv.email, cv.phone, cv.location].filter((s) => s.trim()),
    links: listItems(cv.links),
    skills: listItems(cv.skills),
    langs: listItems(cv.languages),
    accent,
  };
  const t = cv.template;
  const fontFamily = FONTS[t === "classic" || t === "elegant" ? (cv.font === "sans" ? "serif" : cv.font) : cv.font];
  const sheet: CSSProperties = { position: "relative", width: 794, minHeight: 1123, fontFamily, color: INK, background: "#fff", fontSize: t === "compact" ? "9.5pt" : "10.5pt", lineHeight: 1.45, boxSizing: "border-box" };
  const name = cv.name || ({ en: "Your Name", hy: "Ձեր անունը", ru: "Ваше имя" })[cv.locale];
  const lang = cv.locale === "hy" ? "hy" : cv.locale === "ru" ? "ru" : "en";
  const contactLine = [...d.contact, ...d.links].join("  ·  ");

  let inner: ReactNode;

  if (def.layout === "sidebar" || def.layout === "sidebar-right") {
    const right = def.layout === "sidebar-right";
    const palette =
      t === "midnight" ? { bg: "#111827", fg: "#e5e7eb", head: accent, dark: true }
      : t === "sidebar" ? { bg: accent, fg: "#fff", head: "#fff", dark: true }
      : t === "paper" ? { bg: "#f1f3f7", fg: INK, head: accent, dark: false }
      : { bg: tint(accent, 9), fg: INK, head: accent, dark: false };
    const sideHead = (text: string) => (
      <Heading accent={palette.head} variant="light" style={{ color: palette.head, borderBottom: `1px solid ${palette.dark ? "rgb(255 255 255 / 0.3)" : tint(accent, 35)}`, marginTop: 18 }}>
        {text}
      </Heading>
    );
    const side = (
      <aside style={{ padding: "0 24px", color: palette.fg, display: "grid", alignContent: "start", gap: 4 }}>
        {cv.photo && (
          <div style={{ display: "grid", placeItems: "center", marginBottom: 8 }}>
            <Photo src={cv.photo} size={130} ring={palette.dark ? "rgb(255 255 255 / 0.5)" : accent} />
          </div>
        )}
        {(d.contact.length > 0 || d.links.length > 0) && (
          <section>
            {sideHead(lang === "en" ? "Contact" : lang === "hy" ? "Կոնտակտ" : "Контакты")}
            <ContactLines d={d} color={palette.fg} />
          </section>
        )}
        {d.skills.length > 0 && (
          <section>
            {sideHead(d.L.skills)}
            <Chips items={d.skills} accent={accent} dark={palette.dark} />
          </section>
        )}
        {d.langs.length > 0 && (
          <section>
            {sideHead(d.L.languages)}
            <ul style={{ display: "grid", gap: 3, fontSize: "9.5pt" }}>
              {d.langs.map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    );
    const main = (
      <div style={{ padding: "0 30px" }}>
        <div style={{ fontSize: "24pt", fontWeight: 800, lineHeight: 1.1, color: t === "midnight" ? "#111827" : INK }}>{name}</div>
        {cv.title && <p style={{ fontSize: "12.5pt", color: accent, fontWeight: 600, marginTop: 4 }}>{cv.title}</p>}
        {cv.summary.trim() && (
          <section>
            <Heading accent={accent} variant="rule">{d.L.summary}</Heading>
            <p>{cv.summary.trim()}</p>
          </section>
        )}
        {d.exp.length > 0 && (
          <section>
            <Heading accent={accent} variant="rule">{d.L.experience}</Heading>
            <Experience d={d} />
          </section>
        )}
        {d.edu.length > 0 && (
          <section>
            <Heading accent={accent} variant="rule">{d.L.education}</Heading>
            <Education d={d} />
          </section>
        )}
        <Extra d={d} variant="rule" />
      </div>
    );
    const cols = right ? "68% 32%" : "32% 68%";
    inner = (
      <div style={{ display: "grid", gridTemplateColumns: cols, padding: "14mm 0", boxDecorationBreak: "clone" as CSSProperties["boxDecorationBreak"], background: right ? `linear-gradient(to right, #fff 0, #fff 68%, ${palette.bg} 68%)` : `linear-gradient(to right, ${palette.bg} 0, ${palette.bg} 32%, #fff 32%)`, minHeight: 1123 }}>
        {right ? main : side}
        {right ? side : main}
      </div>
    );
  } else if (def.layout === "banner") {
    const gradient = t === "aurora";
    inner = (
      <>
        <header style={{ background: gradient ? `linear-gradient(120deg, ${accent}, color-mix(in srgb, ${accent} 45%, #ec4899))` : accent, color: "#fff", padding: "14mm 14mm 10mm", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "26pt", fontWeight: 800, lineHeight: 1.08 }}>{name}</div>
            {cv.title && <p style={{ fontSize: "13pt", opacity: 0.92, marginTop: 4 }}>{cv.title}</p>}
            {contactLine && <p style={{ fontSize: "9.5pt", opacity: 0.9, marginTop: 8 }}>{contactLine}</p>}
          </div>
          <Photo src={cv.photo} size={112} ring="rgb(255 255 255 / 0.7)" />
        </header>
        <div style={{ padding: "2mm 14mm 14mm" }}>
          <Body d={d} variant={gradient ? "bar" : "rule"} chips={gradient} />
        </div>
      </>
    );
  } else if (def.layout === "centered") {
    inner = (
      <div style={{ padding: "14mm" }}>
        <header style={{ textAlign: "center", borderBottom: `3px double ${tint(accent, 55)}`, paddingBottom: 12 }}>
          {cv.photo && <div style={{ display: "grid", placeItems: "center", marginBottom: 8 }}><Photo src={cv.photo} size={92} ring={accent} /></div>}
          <div style={{ fontSize: "24pt", fontWeight: 600, letterSpacing: "0.04em" }}>{name}</div>
          {cv.title && <p style={{ fontSize: "12pt", color: accent, fontStyle: "italic", marginTop: 2 }}>{cv.title}</p>}
          {contactLine && <p style={{ fontSize: "9.5pt", color: MUTED, marginTop: 6 }}>{contactLine}</p>}
        </header>
        <Body d={d} variant="center" />
      </div>
    );
  } else {
    // single / timeline: classic, modern, compact, minimal, timeline
    const header: Record<string, ReactNode> = {
      classic: (
        <header style={{ borderBottom: `2px solid ${INK}`, paddingBottom: 8, display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "22pt", fontWeight: 700, lineHeight: 1.15 }}>{name}</div>
            {cv.title && <p style={{ fontSize: "12pt", color: MUTED, marginTop: 2 }}>{cv.title}</p>}
            {contactLine && <p style={{ fontSize: "9.5pt", color: MUTED, marginTop: 6 }}>{contactLine}</p>}
          </div>
          <Photo src={cv.photo} size={88} />
        </header>
      ),
      modern: (
        <header style={{ borderLeft: `5px solid ${accent}`, paddingLeft: 16, display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "24pt", fontWeight: 800, lineHeight: 1.1 }}>{name}</div>
            {cv.title && <p style={{ fontSize: "12.5pt", color: accent, fontWeight: 600, marginTop: 2 }}>{cv.title}</p>}
            {contactLine && <p style={{ fontSize: "9.5pt", color: MUTED, marginTop: 6 }}>{contactLine}</p>}
          </div>
          <Photo src={cv.photo} size={92} ring={accent} />
        </header>
      ),
      compact: (
        <header>
          <div style={{ fontSize: "19pt", fontWeight: 700 }}>{name}{cv.title && <span style={{ fontWeight: 400, color: MUTED, fontSize: "12pt" }}> · {cv.title}</span>}</div>
          {contactLine && <p style={{ fontSize: "9pt", color: MUTED, marginTop: 3 }}>{contactLine}</p>}
        </header>
      ),
      minimal: (
        <header style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "28pt", fontWeight: 300, letterSpacing: "0.06em", lineHeight: 1.1 }}>{name}</div>
            {cv.title && <p style={{ fontSize: "10.5pt", letterSpacing: "0.22em", textTransform: "uppercase", color: accent, marginTop: 6 }}>{cv.title}</p>}
            {contactLine && <p style={{ fontSize: "9.5pt", color: MUTED, marginTop: 10 }}>{contactLine}</p>}
          </div>
          <Photo src={cv.photo} size={92} />
        </header>
      ),
      timeline: (
        <header style={{ background: tint(accent, 10), margin: "-14mm -14mm 6px", padding: "12mm 14mm 8mm", display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center", borderBottom: `4px solid ${accent}` }}>
          <div>
            <div style={{ fontSize: "25pt", fontWeight: 800, lineHeight: 1.1 }}>{name}</div>
            {cv.title && <p style={{ fontSize: "12.5pt", color: accent, fontWeight: 600, marginTop: 3 }}>{cv.title}</p>}
            {contactLine && <p style={{ fontSize: "9.5pt", color: MUTED, marginTop: 8 }}>{contactLine}</p>}
          </div>
          <Photo src={cv.photo} size={98} ring={accent} />
        </header>
      ),
    };
    const variant = t === "classic" ? "serif" : t === "minimal" ? "caps" : t === "compact" ? "rule" : "rule";
    inner = (
      <div style={{ padding: t === "compact" ? "11mm 13mm" : "14mm" }}>
        {header[t] ?? header.classic}
        <Body d={d} variant={t === "modern" ? "rule" : variant} timeline={t === "timeline"} chips={t === "modern" || t === "timeline"} />
      </div>
    );
  }

  return (
    <article lang={lang} className="cv-sheet" style={sheet}>
      {inner}
      {cv.credit && (
        <p style={{ position: "absolute", left: 0, right: 0, bottom: "4mm", textAlign: "center", fontSize: "7.5pt", color: MUTED }}>
          {({ en: "Made with SmartFileTools", hy: "Ստեղծված է SmartFileTools-ով", ru: "Создано в SmartFileTools" })[cv.locale]}
        </p>
      )}
    </article>
  );
}
