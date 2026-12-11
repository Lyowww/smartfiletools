import { Fragment, type SVGProps } from "react";
import type { IconName } from "@/lib/seo/tools";

type UiIcon =
  | IconName
  | "upload" | "download" | "x" | "check" | "chevron-left" | "chevron-right" | "chevron-down" | "arrow-left" | "arrow-right" | "arrow-up" | "arrow-down" | "grip" | "menu" | "sun" | "moon"
  | "copy" | "alert" | "lock" | "shield" | "home" | "grid" | "user" | "plus" | "trash" | "camera" | "spinner" | "external" | "eye" | "edit" | "calendar" | "share"
  | "code" | "globe" | "folder" | "layout" | "search" | "puzzle" | "book" | "browser";

const PAGE = "M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z";
const FOLD = "M14 3v4a1 1 0 0 0 1 1h4";

/**
 * Icons drawn on a 24px grid, kept in one file to avoid an icon dependency. Each is an outline and, for
 * pictures of things, a soft fill behind it so it reads as an object rather than a few strokes.
 */
const PATHS: Record<UiIcon, string> = {
  code: "M16 18l6-6-6-6M8 6l-6 6 6 6M14 4l-4 16",
  globe: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0zM3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  layout: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 9h18M9 21V9",
  search: "M4 11a7 7 0 1 0 14 0a7 7 0 1 0 -14 0zM20 20l-4-4",
  puzzle: "M4 4h6v3a2 2 0 1 0 4 0V4h6v6h-3a2 2 0 1 0 0 4h3v6H4z",
  book: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  browser: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 9h18M7 6h.01M10 6h.01",
  pdf: PAGE + FOLD + "M8.5 12.5h7v5h-7z",
  merge: "M9 3h8a2 2 0 0 1 2 2v11M6 7h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM9.5 11.5v5M7 14h5",
  split: "M3.2 6.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0zM3.2 17.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0zM8.3 8.2 20 17M8.3 15.8 20 7",
  compress: "M4 4h16a1 1 0 0 1 1 1v3H3V5a1 1 0 0 1 1-1zM5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M9.5 12.5h5",
  rotate: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5M9 9h6v6H9z",
  reorder: "M12 3 3 7.5l9 4.5 9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
  watermark: "M9.8 13V10a3.5 3.5 0 1 1 4.4 0v3M7 13h10a2 2 0 0 1 2 2v2H5v-2a2 2 0 0 1 2-2zM5 21h14",
  extract: "M15 16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l4 4v3M11 3v4h4M10 13h11M18 10l3 3-3 3",
  image: "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 16l5-5 5 5 2.5-2.5L21 19M13.9 9a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0z",
  images: "M9 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 7v12a2 2 0 0 0 2 2h12M7 14l3.5-3.5L15 15l2-2 4 4",
  text: PAGE + FOLD + "M9 12h6M12 12v6",
  info: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0zM12 16.5v-5M12 8h.01",
  scan: "M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M8.5 8.5h7M12 8.5v7",
  convert: "M4 3h6a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 11h6a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM14.5 4H16a2 2 0 0 1 2 2v2M15.8 6.3 18 8.5l2.2-2.2M9.5 20H8a2 2 0 0 1-2-2v-2M3.8 17.7 6 15.5l2.2 2.2",
  cv: "M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9.2 9a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0zM7.5 17.5c.8-2.3 2.5-3.5 4.5-3.5s3.700 1.2 4.500 3.500",
  sparkles: "M11 3l1.9 5.1L18 10l-5.100 1.9L11 17l-1.9-5.100L4 10l5.100-1.900zM18.500 15l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z",
  summary: PAGE + FOLD + "M8.500 12.500l1 1 2-2M8.500 17l1 1 2-2M14 12.500h2M14 17h2",
  translate: "M5 3h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 10.500 9.500 5.500l2.500 5M7.900 9h3.200M13 17h2l4 3.500V17a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2",
  exam: "M9 3h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M8.500 14l2.500 2.500 4.500-5",
  office: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3",
  download: "M12 4v12M7 11l5 5 5-5M4 20h16",
  x: "M6 6l12 12M18 6L6 18",
  eye: "M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4",
  check: "M5 12.500l4.500 4.500L19 7.500",
  "chevron-left": "M15 6l-6 6 6 6",
  "chevron-right": "M9 6l6 6-6 6",
  "chevron-down": "M6 9l6 6 6-6",
  "arrow-left": "M19 12H5M11 6l-6 6 6 6",
  "arrow-right": "M5 12h14M13 6l6 6-6 6",
  "arrow-up": "M12 19V5M6 11l6-6 6 6",
  "arrow-down": "M12 5v14M6 13l6 6 6-6",
  grip: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
  menu: "M4 7h16M4 12h16M4 17h16",
  sun: "M7.5 12a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0zM12 2v2.500M12 19.500V22M4.600 4.600l1.700 1.700M17.700 17.700l1.700 1.700M2 12h2.500M19.500 12H22M4.600 19.400l1.700-1.700M17.700 6.300l1.700-1.700",
  moon: "M20.500 14.500A8.500 8.500 0 0 1 9.500 3.500a8.500 8.500 0 1 0 11 11z",
  share: "M15 6.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0zM4 12a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0 -5 0zM15 17.500a2.500 2.500 0 1 0 5 0a2.500 2.500 0 1 0 -5 0zM8.600 10.800l6.400-3.100M8.600 13.200l6.400 3.100",
  copy: "M10 9h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM5 15H4V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v1",
  alert: "M12 3.500 21.500 20h-19zM12 10v4M12 17h.01",
  lock: "M7 11h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2zM8 11V7a4 4 0 0 1 8 0v4M12 15v2",
  shield: "M12 3l8 3v6c0 4.500-3.400 8.300-8 9-4.600-.7-8-4.500-8-9V6zM9 12l2 2 4-4",
  home: "M3 11l9-7.500 9 7.500M5 9.500V19a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.500",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  user: "M8 8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0zM4 21c1-4 4.200-6 8-6s7 2 8 6",
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4",
  camera: "M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8.5 13.5a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0z",
  spinner: "M12 3a9 9 0 1 0 9 9",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
};

/** The soft fill drawn behind the outline. */
const FILLS: Partial<Record<UiIcon, string>> = {
  pdf: PAGE,
  merge: "M6 7h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z",
  split: "M3.2 6.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0zM3.2 17.5a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0z",
  compress: "M3 4h18v4H3z",
  rotate: "M9 9h6v6H9z",
  reorder: "M12 3 3 7.500l9 4.500 9-4.500z",
  watermark: "M7 13h10a2 2 0 0 1 2 2v2H5v-2a2 2 0 0 1 2-2z",
  extract: "M6 3h5l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
  image: "M3 16l5-5 5 5 2.500-2.500L21 19a2 2 0 0 1-2 1H5a2 2 0 0 1-2-2z",
  images: "M9 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
  text: PAGE,
  info: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0z",
  convert: "M3 3h8v10H3zM13 11h8v10h-8z",
  cv: "M4 3h16v18H4zM9.2 9a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0z",
  sparkles: "M11 3l1.900 5.100L18 10l-5.100 1.900L11 17l-1.900-5.100L4 10l5.100-1.900z",
  summary: PAGE,
  translate: "M5 3h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
  exam: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z",
  office: "M4 4h7v7H4zM13 13h7v7h-7z",
  eye: "M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z",
  edit: "M4 20h4L19 9l-4-4L4 16z",
  sun: "M7.5 12a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0z",
  moon: "M20.500 14.500A8.500 8.500 0 0 1 9.500 3.500a8.500 8.500 0 1 0 11 11z",
  copy: "M9 9h11v12H9z",
  alert: "M12 3.500 21.500 20h-19z",
  lock: "M5 11h14v10H5z",
  shield: "M12 3l8 3v6c0 4.500-3.400 8.300-8 9-4.600-.7-8-4.500-8-9V6z",
  home: "M5 9.500 12 3.500l7 6V20H5z",
  grid: "M4 4h6v6H4zM14 14h6v6h-6z",
  user: "M8 8a4 4 0 1 0 8 0a4 4 0 1 0 -8 0z",
  trash: "M6 7l1 13h10l1-13z",
  calendar: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3H3z",
  camera: "M8.5 13.5a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0z",
};

export function Icon({ name, className, ...rest }: { name: UiIcon } & SVGProps<SVGSVGElement>) {
  const fill = FILLS[name];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className ?? "size-5"}
      {...rest}
    >
      {fill && <path d={fill} fill="currentColor" stroke="none" opacity={0.22} />}
      <path d={PATHS[name]} />
    </svg>
  );
}

/** "A to B" with a drawn arrow. Screen readers and copied text still get the arrow character. */
export function ArrowTo() {
  return (
    <>
      <Icon name="arrow-right" className="mx-[0.35em] inline-block size-[1em] align-[-0.15em] opacity-60" />
      <span className="sr-only">→</span>
    </>
  );
}

/** A label such as "PDF → Word", with every arrow character drawn as the icon. */
export function WithArrows({ text }: { text: string }) {
  return text.split(/\s*→\s*/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <ArrowTo />}
      {part}
    </Fragment>
  ));
}

export type { UiIcon };
