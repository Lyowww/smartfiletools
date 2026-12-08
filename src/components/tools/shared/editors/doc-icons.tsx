"use client";

import { useTx } from "@/i18n/editor-strings";

/** Small stroke-icon set (24×24, lucide-style paths) used by the document, slide and site editors. */
const P: Record<string, string> = {
  undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3",
  redo: "m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3",
  bold: "M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z",
  italic: "M19 4h-9M14 20H5M15 4 9 20",
  underline: "M6 4v7a6 6 0 0 0 12 0V4M4 21h16",
  strike: "M16 4H9a3 3 0 0 0-2.8 4M14 12a4 4 0 0 1 0 8H6M4 12h16",
  sub: "m4 5 8 8M12 5l-8 8M20 19h-4c0-1.5 4-2.5 4-4.5a2 2 0 0 0-4 0",
  sup: "m4 19 8-8M12 19 4 11M20 11h-4c0-1.5 4-2.5 4-4.5a2 2 0 0 0-4 0",
  alignLeft: "M21 6H3M15 12H3M17 18H3",
  alignCenter: "M21 6H3M17 12H7M19 18H5",
  alignRight: "M21 6H3M21 12H9M21 18H7",
  alignJustify: "M21 6H3M21 12H3M21 18H3",
  ul: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  ol: "M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1",
  indent: "M3 8l4 4-4 4M21 6H11M21 12h-6M21 18H11",
  outdent: "M7 8l-4 4 4 4M21 6H11M21 12h-6M21 18H11",
  quote: "M6 17h3l2-4V7H5v6h3zM15 17h3l2-4V7h-6v6h3z",
  code: "m16 18 6-6-6-6M8 6l-6 6 6 6",
  link: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
  image: "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M21 15l-5-5L5 21",
  table: "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10h18M3 15h18M9 3v18M15 3v18",
  hr: "M3 12h18M8 7l4-4 4 4M8 17l4 4 4-4",
  pagebreak: "M4 4v5h16V4M4 20v-5h16v5M3 12h2M9 12h2M13 12h2M19 12h2",
  search: "m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14",
  print: "M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z",
  highlight: "m9 11-6 6v3h9l3-3M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4",
  eraser: "m7 21-4.3-4.3a1 1 0 0 1 0-1.4l9.6-9.6a1 1 0 0 1 1.4 0l5.6 5.6a1 1 0 0 1 0 1.4L13 21M22 21H7M5 11l9 9",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
  copy: "M8 8h12v12H8zM4 16V4h12",
  zoomIn: "m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M11 8v6M8 11h6",
  zoomOut: "m21 21-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M8 11h6",
  list: "M3 5h18M3 12h18M3 19h12",
  merge: "M8 6 3 12l5 6M16 6l5 6-5 6M3 12h18",
  split: "M12 3v18M8 8l-4 4 4 4M16 8l4 4-4 4",
  play: "M6 4v16l14-8z",
  text: "M4 7V4h16v3M9 20h6M12 4v16",
  square: "M4 4h16v16H4z",
  circle: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18",
  triangle: "M12 3 2 21h20z",
  arrow: "M5 12h14M13 6l6 6-6 6",
  line: "M5 19 19 5",
  star: "m12 2 3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z",
  layers: "m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5",
  front: "M8 8h12v12H8zM4 16V4h12",
  back: "M4 4h12v12H4zM8 20h12V8",
  chevL: "m15 18-6-6 6-6",
  chevR: "m9 18 6-6-6-6",
  chevU: "m18 15-6-6-6 6",
  chevD: "m6 9 6 6 6-6",
  download: "M12 3v12M7 10l5 5 5-5M4 21h16",
  upload: "M12 15V3M7 8l5-5 5 5M4 21h16",
  desktop: "M3 5h18v12H3zM8 21h8M12 17v4",
  tablet: "M6 2h12v20H6zM11 18h2",
  phone: "M8 2h8v20H8zM11 18h2",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  move: "M5 9 2 12l3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20",
  palette: "M12 22a10 10 0 1 1 10-10c0 3-2 4-4 4h-2a2 2 0 0 0-1 3.7c.7.5.3 2.3-3 2.3M7.5 10.5h.01M12 7h.01M16.5 10.5h.01",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6",
  note: "M4 4h16v13H8l-4 4zM8 9h8M8 13h5",
  box: "M4 4h16v16H4zM9 9h6v6H9z",
  button: "M3 8h18v8H3zM8 12h8",
  heading: "M6 4v16M18 4v16M6 12h12",
  duplicate: "M8 8h12v12H8zM4 16V4h12",
  group: "M3 3h6v6H3zM15 15h6v6h-6zM9 6h6a3 3 0 0 1 3 3v6",
  align_v: "M12 3v18M7 7h10v4H7zM9 14h6v4H9z",
  code2: "m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16",
  check: "M5 12.5l4.5 4.5L19 7.5",
  pencil: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  parent: "M9 9H5V5M5 9l4-4M5 9h9a5 5 0 0 1 5 5v5",
  rotateLeft: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
  rotateRight: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5",
  flipH: "M12 3v18M8 7l-5 10h5zM16 7l5 10h-5z",
  flipV: "M3 12h18M7 8l10-5v5zM7 16l10 5v-5z",
};

export function Ic({ n, size = 16 }: { n: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={P[n] ?? P.square} />
    </svg>
  );
}

/** Ribbon button: icon (or text) + tooltip, optional active state. */
export function RB({
  label,
  icon,
  text,
  onClick,
  active,
  disabled,
  wide,
}: {
  label: string;
  icon?: string;
  text?: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  wide?: boolean;
}) {
  const tx = useTx();
  return (
    <button
      type="button"
      title={tx(label)}
      aria-label={tx(label)}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition disabled:opacity-35 ${wide ? "px-2.5" : "w-8"} ${active ? "bg-grad" : "text-fg/80 hover:bg-[var(--line)]"}`}
    >
      {icon && <Ic n={icon} />}
      {text && tx(text)}
    </button>
  );
}

export function Sep() {
  return <span className="mx-1 h-5 w-px shrink-0 bg-[var(--line)]" aria-hidden="true" />;
}

export function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const tx = useTx();
  return (
    <div className="flex flex-col items-start gap-0.5 px-1.5">
      <div className="flex flex-wrap items-center gap-0.5">{children}</div>
      <span className="text-[10px] uppercase tracking-wide text-subtle">{tx(title)}</span>
    </div>
  );
}

/** Colour swatch input styled as a ribbon button. */
export function ColorBtn({
  label,
  icon,
  value,
  onChange,
}: {
  label: string;
  icon: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const tx = useTx();
  return (
    <label
      title={tx(label)}
      className="relative inline-flex h-8 w-8 cursor-pointer flex-col items-center justify-center rounded-lg text-fg/80 hover:bg-[var(--line)]"
    >
      <Ic n={icon} />
      <span className="mt-0.5 h-1 w-4 rounded-sm" style={{ background: value }} />
      <input
        type="color"
        aria-label={tx(label)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
    </label>
  );
}
