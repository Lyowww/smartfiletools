import type { CSSProperties, ReactNode } from "react";
import { bulletLines, CV_LABELS, dateRange, filledSections, listItems, type CvData, type CvFont } from "@/lib/cv/model";
import { getTemplate, type HeadStyle, type HeaderStyle, type PhotoShape } from "@/lib/cv/templates";

/**
 * Print-ready CV rendering for every template, driven by the style each template declares. Fixed A4 width (794px) with fixed light colours so it prints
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

/** Turns a template colour token ("accent", "tint9", "ocean", "#123456") into a CSS background. */
function paint(token: string, accent: string): string {
  if (token === "accent") return accent;
  const mix = token.match(/^tint(\d+)$/);
  if (mix) return tint(accent, Number(mix[1]));
  if (token === "gradient") return `linear-gradient(120deg, ${accent}, color-mix(in srgb, ${accent} 45%, #ec4899))`;
  if (token === "sunrise") return `linear-gradient(120deg, ${accent}, color-mix(in srgb, ${accent} 40%, #f59e0b))`;
  if (token === "ocean") return `linear-gradient(120deg, ${accent}, color-mix(in srgb, ${accent} 45%, #06b6d4))`;
  return token;
}

const RADIUS: Record<PhotoShape, string | number> = { round: "50%", square: 0, rounded: 14 };

function Photo({ src, size, ring, shape = "round", height }: { src: string; size: number; ring?: string; shape?: PhotoShape; height?: number }) {
  if (!src) return null;
  // eslint-disable-next-line @next/next/no-img-element -- local data URL, not optimisable
  return <img src={src} alt="" width={size} height={height ?? size} style={{ width: size, height: height ?? size, borderRadius: RADIUS[shape], objectFit: "cover", border: ring ? `3px solid ${ring}` : undefined }} />;
}

function Heading({ children, style, accent, variant = "rule" }: { children: ReactNode; style?: CSSProperties; accent: string; variant?: HeadStyle | "light" }) {
  const base: CSSProperties = { fontSize: "10.5pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", margin: "18px 0 8px", ...style };
  if (variant === "rule") Object.assign(base, { color: accent, borderBottom: `1.5px solid ${tint(accent, 35)}`, paddingBottom: 3 });
  if (variant === "caps") Object.assign(base, { color: accent, letterSpacing: "0.2em", fontWeight: 600, fontSize: "9.5pt" });
  if (variant === "serif") Object.assign(base, { color: INK, borderBottom: "1px solid #c9ccd6", paddingBottom: 3, fontFamily: FONTS.serif });
  if (variant === "center") Object.assign(base, { color: INK, textAlign: "center", fontFamily: FONTS.serif, letterSpacing: "0.18em", display: "flex", alignItems: "center", gap: 12 });
  if (variant === "light") Object.assign(base, { color: "#fff", borderBottom: "1px solid rgb(255 255 255 / 0.3)", paddingBottom: 3, marginTop: 20, fontSize: "9.5pt" });
  if (variant === "bar") Object.assign(base, { color: accent, borderLeft: `4px solid ${accent}`, paddingLeft: 8 });
  if (variant === "pill") Object.assign(base, { color: "#fff", background: accent, padding: "3px 14px", borderRadius: 999, display: "inline-block", fontSize: "9.5pt" });
  if (variant === "block") Object.assign(base, { color: INK, background: tint(accent, 16), padding: "4px 10px", borderRadius: 4, fontSize: "10pt" });
  if (variant === "solid") Object.assign(base, { color: "#fff", background: accent, padding: "4px 10px", fontSize: "9.5pt", letterSpacing: "0.14em" });
  if (variant === "hash") Object.assign(base, { color: accent, textTransform: "none", letterSpacing: 0, fontFamily: FONTS.mono, fontSize: "11pt" });
  if (variant === "dot") Object.assign(base, { color: INK, display: "flex", alignItems: "center", gap: 8 });
  if (variant === "under") Object.assign(base, { color: INK, fontSize: "11pt", letterSpacing: "0.12em" });
  return (
    <div style={base}>
      {variant === "center" && <span style={{ flex: 1, height: 1, background: "#c9ccd6" }} />}
      {variant === "dot" && <span style={{ width: 9, height: 9, borderRadius: "50%", background: accent, flexShrink: 0 }} />}
      {variant === "hash" && "## "}
      {variant === "under" ? <span style={{ display: "inline-block", borderBottom: `3px solid ${accent}`, paddingBottom: 3 }}>{children}</span> : children}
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

function Extra({ d, variant }: { d: Data; variant: HeadStyle }) {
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
function Body({ d, variant, timeline, chips, eduFirst }: { d: Data; variant: HeadStyle; timeline?: boolean; chips?: boolean; eduFirst?: boolean }) {
  const { cv, L, accent } = d;
  const H = (text: string) => <Heading accent={accent} variant={variant}>{text}</Heading>;
  const expSection = d.exp.length > 0 && (
    <section>
      {H(L.experience)}
      <Experience d={d} timeline={timeline} />
    </section>
  );
  const eduSection = d.edu.length > 0 && (
    <section>
      {H(L.education)}
      <Education d={d} />
    </section>
  );
  return (
    <>
      {cv.summary.trim() && (
        <section>
          {H(L.summary)}
          <p>{cv.summary.trim()}</p>
        </section>
      )}
      {eduFirst ? eduSection : expSection}
      {eduFirst ? expSection : eduSection}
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

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]!.toUpperCase()).join("");
}

export function CvPreview({ cv }: { cv: CvData }) {
  const def = getTemplate(cv.template) ?? getTemplate("classic")!;
  const st = def.style;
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
  const fontFamily = FONTS[cv.font === "sans" && st.font ? st.font : cv.font];
  const sheet: CSSProperties = { position: "relative", width: 794, minHeight: 1123, fontFamily, color: INK, background: "#fff", fontSize: st.compact ? "9.5pt" : "10.5pt", lineHeight: 1.45, boxSizing: "border-box" };
  const name = cv.name || ({ en: "Your Name", hy: "Ձեր անունը", ru: "Ваше имя" })[cv.locale];
  const lang = cv.locale === "hy" ? "hy" : cv.locale === "ru" ? "ru" : "en";
  const contactLine = [...d.contact, ...d.links].join("  ·  ");
  const head = st.head ?? "rule";
  const shape = st.photo ?? "round";
  const contactTitle = lang === "en" ? "Contact" : lang === "hy" ? "Կոնտակտ" : "Контакты";
  const body = (variant: HeadStyle = head) => <Body d={d} variant={variant} timeline={st.timeline} chips={st.chips} eduFirst={st.eduFirst} />;

  /** The sidebar column (or the right-hand one) shared by the sidebar layouts. */
  const sidebar = () => {
    const sd = st.side!;
    const bg = paint(sd.bg, accent);
    const headColor = sd.head === "accent" ? accent : sd.head;
    const sideHead = (text: string) => (
      <Heading accent={headColor} variant="light" style={{ color: headColor, borderBottom: `1px solid ${sd.dark ? "rgb(255 255 255 / 0.3)" : tint(accent, 35)}`, marginTop: 18 }}>
        {text}
      </Heading>
    );
    const wide = sd.photo === "wide" && cv.photo;
    return {
      bg,
      node: (
        <aside style={{ padding: "0 24px", color: sd.fg, display: "grid", alignContent: "start", gap: 4 }}>
          {wide && (
            <div style={{ margin: "-14mm -24px 10px" }}>
              <Photo src={cv.photo} size={Math.round((794 * sd.width) / 100)} height={Math.round((794 * sd.width) / 100)} shape="square" />
            </div>
          )}
          {cv.photo && !wide && (
            <div style={{ display: "grid", placeItems: "center", marginBottom: 8 }}>
              <Photo src={cv.photo} size={sd.width < 30 ? 110 : 130} ring={sd.dark ? "rgb(255 255 255 / 0.5)" : accent} shape={sd.photo && sd.photo !== "wide" ? sd.photo : "round"} />
            </div>
          )}
          {sd.nameIn && (
            <div style={{ marginBottom: 4 }}>
              <div style={{ fontSize: "19pt", fontWeight: 800, lineHeight: 1.12, overflowWrap: "anywhere" }}>{name}</div>
              {cv.title && <p style={{ fontSize: "11pt", fontWeight: 600, marginTop: 4, color: sd.dark ? sd.fg : accent, opacity: sd.dark ? 0.9 : 1 }}>{cv.title}</p>}
            </div>
          )}
          {(d.contact.length > 0 || d.links.length > 0) && (
            <section>
              {sideHead(contactTitle)}
              <ContactLines d={d} color={sd.fg} />
            </section>
          )}
          {d.skills.length > 0 && (
            <section>
              {sideHead(d.L.skills)}
              <Chips items={d.skills} accent={accent} dark={sd.dark} />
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
      ),
    };
  };

  /** The main column of the sidebar layouts: no skills or languages, they live in the sidebar. */
  const mainColumn = (withTitle: boolean) => (
    <div style={{ padding: "0 30px" }}>
      {withTitle && (
        <>
          <div style={{ fontSize: "24pt", fontWeight: 800, lineHeight: 1.1 }}>{name}</div>
          {cv.title && <p style={{ fontSize: "12.5pt", color: accent, fontWeight: 600, marginTop: 4 }}>{cv.title}</p>}
        </>
      )}
      {cv.summary.trim() && (
        <section>
          <Heading accent={accent} variant="rule">{d.L.summary}</Heading>
          <p>{cv.summary.trim()}</p>
        </section>
      )}
      {d.exp.length > 0 && (
        <section>
          <Heading accent={accent} variant="rule">{d.L.experience}</Heading>
          <Experience d={d} timeline={st.timeline} />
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

  let inner: ReactNode;

  if (st.side && (def.layout === "sidebar" || def.layout === "sidebar-right")) {
    const right = def.layout === "sidebar-right";
    const sd = st.side;
    const { bg, node } = sidebar();
    const main = mainColumn(!sd.nameIn);
    const w = sd.width;
    inner = (
      <div style={{ display: "grid", gridTemplateColumns: right ? `${100 - w}% ${w}%` : `${w}% ${100 - w}%`, padding: "14mm 0", boxDecorationBreak: "clone" as CSSProperties["boxDecorationBreak"], background: right ? `linear-gradient(to right, #fff 0, #fff ${100 - w}%, ${bg} ${100 - w}%)` : `linear-gradient(to right, ${bg} 0, ${bg} ${w}%, #fff ${w}%)`, minHeight: 1123 }}>
        {right ? main : node}
        {right ? node : main}
      </div>
    );
  } else if (st.banner) {
    const bn = st.banner;
    const center = bn.align === "center";
    const light = bn.bg === "#ffffff";
    const header = (
      <header style={{ background: paint(bn.bg, accent), color: light ? INK : "#fff", padding: "14mm 14mm 10mm", display: "flex", flexDirection: center ? "column" : "row", textAlign: center ? "center" : "left", alignItems: "center", justifyContent: center ? "center" : "space-between", gap: center ? 10 : 20 }}>
        {center && <Photo src={cv.photo} size={104} ring="rgb(255 255 255 / 0.7)" shape={shape} />}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "26pt", fontWeight: 800, lineHeight: 1.08 }}>{name}</div>
          {cv.title && <p style={{ fontSize: "13pt", opacity: 0.92, marginTop: 4 }}>{cv.title}</p>}
          {contactLine && <p style={{ fontSize: "9.5pt", opacity: 0.9, marginTop: 8 }}>{contactLine}</p>}
        </div>
        {!center && <Photo src={cv.photo} size={112} ring="rgb(255 255 255 / 0.7)" shape={shape} />}
      </header>
    );
    if (def.layout === "banner-sidebar" && st.side) {
      const sd = st.side;
      const { bg, node } = sidebar();
      const w = sd.width;
      inner = (
        <div style={{ background: `linear-gradient(to right, ${bg} 0, ${bg} ${w}%, #fff ${w}%)`, minHeight: 1123 }}>
          {header}
          <div style={{ display: "grid", gridTemplateColumns: `${w}% ${100 - w}%`, padding: "8mm 0 14mm" }}>
            {node}
            {mainColumn(false)}
          </div>
        </div>
      );
    } else {
      inner = (
        <>
          {header}
          <div style={{ padding: "2mm 14mm 14mm" }}>{body()}</div>
        </>
      );
    }
  } else if (def.layout === "centered") {
    inner = (
      <div style={{ padding: "14mm" }}>
        <header style={{ textAlign: "center", borderBottom: `3px double ${tint(accent, 55)}`, paddingBottom: 12 }}>
          {cv.photo && <div style={{ display: "grid", placeItems: "center", marginBottom: 8 }}><Photo src={cv.photo} size={92} ring={accent} shape={shape} /></div>}
          <div style={{ fontSize: "24pt", fontWeight: 600, letterSpacing: "0.04em" }}>{name}</div>
          {cv.title && <p style={{ fontSize: "12pt", color: accent, fontStyle: "italic", marginTop: 2 }}>{cv.title}</p>}
          {contactLine && <p style={{ fontSize: "9.5pt", color: MUTED, marginTop: 6 }}>{contactLine}</p>}
        </header>
        {body()}
      </div>
    );
  } else {
    // One column: the header decides the look.
    const kind: HeaderStyle = st.header ?? "classic";
    const photo = (size: number, ring?: string) => <Photo src={cv.photo} size={size} ring={ring} shape={shape} />;
    const titleLine = (color: string, size = "12.5pt", weight: number | string = 600) => cv.title && <p style={{ fontSize: size, color, fontWeight: weight, marginTop: 3 }}>{cv.title}</p>;
    const contact = (extra?: CSSProperties) => contactLine && <p style={{ fontSize: "9.5pt", color: MUTED, marginTop: 6, ...extra }}>{contactLine}</p>;
    const bleed = (bg: string, extra: CSSProperties = {}): CSSProperties => ({ background: bg, margin: "-14mm -14mm 6px", padding: "12mm 14mm 8mm", display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center", ...extra });
    const [first, ...rest] = name.split(/\s+/);
    const header: Record<HeaderStyle, ReactNode> = {
      classic: (
        <header style={{ borderBottom: `2px solid ${INK}`, paddingBottom: 8, display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "22pt", fontWeight: 700, lineHeight: 1.15 }}>{name}</div>
            {titleLine(MUTED, "12pt", 400)}
            {contact()}
          </div>
          {photo(88)}
        </header>
      ),
      modern: (
        <header style={{ borderLeft: `5px solid ${accent}`, paddingLeft: 16, display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "24pt", fontWeight: 800, lineHeight: 1.1 }}>{name}</div>
            {titleLine(accent)}
            {contact()}
          </div>
          {photo(92, accent)}
        </header>
      ),
      compact: (
        <header>
          <div style={{ fontSize: "19pt", fontWeight: 700 }}>{name}{cv.title && <span style={{ fontWeight: 400, color: MUTED, fontSize: "12pt" }}> · {cv.title}</span>}</div>
          {contact({ fontSize: "9pt", marginTop: 3 })}
        </header>
      ),
      minimal: (
        <header style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "28pt", fontWeight: 300, letterSpacing: "0.06em", lineHeight: 1.1 }}>{name}</div>
            {cv.title && <p style={{ fontSize: "10.5pt", letterSpacing: "0.22em", textTransform: "uppercase", color: accent, marginTop: 6 }}>{cv.title}</p>}
            {contact({ marginTop: 10 })}
          </div>
          {photo(92)}
        </header>
      ),
      tint: (
        <header style={bleed(tint(accent, 10), { borderBottom: `4px solid ${accent}` })}>
          <div>
            <div style={{ fontSize: "25pt", fontWeight: 800, lineHeight: 1.1 }}>{name}</div>
            {titleLine(accent)}
            {contact({ marginTop: 8 })}
          </div>
          {photo(98, accent)}
        </header>
      ),
      band: (
        <header style={bleed("#eef0f4", { alignItems: "flex-start" })}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: "25pt", fontWeight: 700, lineHeight: 1.1 }}>{name}</div>
            {titleLine(accent, "12.5pt", 600)}
          </div>
          <ul style={{ display: "grid", gap: 3, fontSize: "9.5pt", color: MUTED, textAlign: "right", maxWidth: 250, wordBreak: "break-word" }}>
            {[...d.contact, ...d.links].map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
          {photo(88, undefined)}
        </header>
      ),
      bold: (
        <header style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "32pt", fontWeight: 900, lineHeight: 1.02, textTransform: "uppercase", letterSpacing: "-0.01em", overflowWrap: "anywhere" }}>{name}</div>
            <div style={{ width: 64, height: 6, background: accent, margin: "8px 0" }} />
            {titleLine(INK, "12.5pt", 600)}
            {contact({ marginTop: 4 })}
          </div>
          {photo(96)}
        </header>
      ),
      stack: (
        <header style={{ borderTop: `8px solid ${accent}`, margin: "-14mm -14mm 6px", padding: "11mm 14mm 4mm", display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "30pt", lineHeight: 1.05, overflowWrap: "anywhere" }}>
              <span style={{ fontWeight: 300 }}>{first}</span>
              {rest.length > 0 && <span style={{ fontWeight: 900 }}> {rest.join(" ")}</span>}
            </div>
            {cv.title && <p style={{ fontSize: "10.5pt", letterSpacing: "0.2em", textTransform: "uppercase", color: accent, fontWeight: 700, marginTop: 6 }}>{cv.title}</p>}
            {contact({ marginTop: 8 })}
          </div>
          {photo(92)}
        </header>
      ),
      monogram: (
        <header style={{ display: "flex", gap: 18, alignItems: "center" }}>
          {cv.photo ? photo(84) : <div style={{ width: 84, height: 84, background: accent, color: "#fff", display: "grid", placeItems: "center", fontSize: "26pt", fontWeight: 800, flexShrink: 0, borderRadius: shape === "round" ? "50%" : RADIUS[shape] }}>{initials(name)}</div>}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "24pt", fontWeight: 800, lineHeight: 1.1 }}>{name}</div>
            {titleLine(accent)}
            {contact()}
          </div>
        </header>
      ),
      dark: (
        <header style={bleed("#1f2937", { borderBottom: `5px solid ${accent}`, color: "#fff" })}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: "26pt", fontWeight: 800, lineHeight: 1.1 }}>{name}</div>
            {cv.title && <p style={{ fontSize: "12.5pt", color: tint(accent, 55), fontWeight: 600, marginTop: 3 }}>{cv.title}</p>}
            {contactLine && <p style={{ fontSize: "9.5pt", opacity: 0.85, marginTop: 8 }}>{contactLine}</p>}
          </div>
          {photo(98, "rgb(255 255 255 / 0.6)")}
        </header>
      ),
    };
    inner = (
      <div style={{ padding: st.compact ? "11mm 13mm" : "14mm" }}>
        {header[kind]}
        {body()}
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
