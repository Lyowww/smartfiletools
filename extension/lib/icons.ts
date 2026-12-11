// Icons and logo copied from the website (src/components/ui), drawn on a 24px grid.
const ICONS = {
  "convert": ["M4 3h6a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 11h6a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM14.5 4H16a2 2 0 0 1 2 2v2M15.8 6.3 18 8.5l2.2-2.2M9.5 20H8a2 2 0 0 1-2-2v-2M3.8 17.7 6 15.5l2.2 2.2", "M3 3h8v10H3zM13 11h8v10h-8z"],
  "sparkles": ["M11 3l1.9 5.1L18 10l-5.100 1.9L11 17l-1.9-5.100L4 10l5.100-1.900zM18.500 15l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z", "M11 3l1.900 5.100L18 10l-5.100 1.900L11 17l-1.900-5.100L4 10l5.100-1.900z"],
  "scan": ["M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M8.5 8.5h7M12 8.5v7"],
  "pdf": ["M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v4a1 1 0 0 0 1 1h4M8.5 12.5h7v5h-7z", "M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"],
  "merge": ["M9 3h8a2 2 0 0 1 2 2v11M6 7h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM9.5 11.5v5M7 14h5", "M6 7h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"],
  "split": ["M3.2 6.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0zM3.2 17.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0zM8.3 8.2 20 17M8.3 15.8 20 7", "M3.2 6.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0zM3.2 17.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0z"],
  "compress": ["M4 4h16a1 1 0 0 1 1 1v3H3V5a1 1 0 0 1 1-1zM5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M9.5 12.5h5", "M3 4h18v4H3z"],
  "rotate": ["M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5M9 9h6v6H9z", "M9 9h6v6H9z"],
  "extract": ["M15 16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l4 4v3M11 3v4h4M10 13h11M18 10l3 3-3 3", "M6 3h5l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"],
  "image": ["M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 16l5-5 5 5 2.5-2.5L21 19M13.9 9a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0z", "M3 16l5-5 5 5 2.500-2.500L21 19a2 2 0 0 1-2 1H5a2 2 0 0 1-2-2z"],
  "images": ["M9 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 7v12a2 2 0 0 0 2 2h12M7 14l3.5-3.5L15 15l2-2 4 4", "M9 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"],
  "text": ["M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v4a1 1 0 0 0 1 1h4M9 12h6M12 12v6", "M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"],
  "translate": ["M5 3h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 10.500 9.500 5.500l2.500 5M7.900 9h3.200M13 17h2l4 3.500V17a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2", "M5 3h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"],
  "summary": ["M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v4a1 1 0 0 0 1 1h4M8.500 12.500l1 1 2-2M8.500 17l1 1 2-2M14 12.500h2M14 17h2", "M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"],
  "upload": ["M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"],
  "download": ["M12 4v12M7 11l5 5 5-5M4 20h16"],
  "x": ["M6 6l12 12M18 6L6 18"],
  "check": ["M5 12.500l4.500 4.500L19 7.500"],
  "arrow-up": ["M12 19V5M6 11l6-6 6 6"],
  "arrow-down": ["M12 5v14M6 13l6 6 6-6"],
  "arrow-right": ["M5 12h14M13 6l6 6-6 6"],
  "chevron-right": ["M9 6l6 6-6 6"],
  "copy": ["M10 9h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM5 15H4V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1", "M9 9h11v12H9z"],
  "alert": ["M12 3.500 21.500 20h-19zM12 10v4M12 17h.01", "M12 3.500 21.500 20h-19z"],
  "lock": ["M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V7a4 4 0 0 1 8 0v4M12 15v2", "M5 11h14v10H5z"],
  "shield": ["M12 3l8 3v6c0 4.500-3.400 8.300-8 9-4.600-.7-8-4.500-8-9V6zM9 12l2 2 4-4", "M12 3l8 3v6c0 4.500-3.400 8.300-8 9-4.600-.7-8-4.500-8-9V6z"],
  "camera": ["M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8.5 13.5a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0z", "M8.5 13.5a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0z"],
  "external": ["M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"],
  "edit": ["M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4", "M4 20h4L19 9l-4-4L4 16z"],
  "info": ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0zM12 16.5v-5M12 8h.01", "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z"],
  "plus": ["M12 5v14M5 12h14"],
  "globe": ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.500-3.8 9c-2.500-2.500-3.800-5.500-3.800-9S9.500 5.500 12 3z"],
  "wand": ["M4 20 15 9M13 7l4 4M18 3v4M16 5h4M7 4v3M5.500 5.500h3M19 14v3M17.500 15.500h3"],
  "bulb": ["M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.7.600 1 1.300 1 2.100h5c0-.8.300-1.500 1-2.100A6 6 0 0 0 12 3z"],
  "key": ["M4 15.500a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0 -9 0zM11.700 12.300 20 4M16 8l3 3"],
  "smile": ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0zM8 14s1.500 2 4 2 4-2 4-2M9 9h.01M15 9h.01"],
  "search": ["M4 11a7 7 0 1 0 14 0a7 7 0 1 0 -14 0zM21 21l-5-5"],
  "help": ["M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0zM9.500 9a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .900-1 1.700M12 17h.01"],
  "panel": ["M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM15 4v16"],
} satisfies Record<string, [outline: string, fill?: string]>;

export type IconName = keyof typeof ICONS;

const NS = "http://www.w3.org/2000/svg";
const make = (tag: string, attrs: Record<string, string | number>) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
};

export function icon(name: IconName, size = 20): SVGElement {
  const [outline, fill] = ICONS[name] as [string, string?];
  const svg = make("svg", { viewBox: "0 0 24 24", width: size, height: size, fill: "none", stroke: "currentColor", "stroke-width": 1.7, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", class: "ic" }) as SVGElement;
  if (fill) svg.append(make("path", { d: fill, fill: "currentColor", "fill-opacity": 0.16, stroke: "none" }));
  svg.append(make("path", { d: outline }));
  return svg;
}
