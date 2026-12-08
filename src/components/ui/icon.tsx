import type { SVGProps } from "react";
import type { IconName } from "@/lib/seo/tools";

type UiIcon =
  | IconName
  | "upload" | "download" | "x" | "check" | "chevron-right" | "chevron-down" | "arrow-up" | "arrow-down" | "menu" | "sun" | "moon"
  | "copy" | "alert" | "lock" | "shield" | "home" | "grid" | "user" | "plus" | "trash" | "camera" | "spinner" | "external" | "eye" | "edit" | "calendar";

/** Stroke icons (24px grid, 1.6 stroke) kept in one file to avoid an icon dependency. */
const PATHS: Record<UiIcon, string> = {
  pdf: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4",
  merge: "M8 3v6a4 4 0 0 0 4 4 4 4 0 0 1 4 4v4M16 3v6a4 4 0 0 1-4 4M5 18l3 3 3-3",
  split: "M12 21v-7a4 4 0 0 0-4-4H4M12 14a4 4 0 0 1 4-4h4M7 7l-3 3 3 3M17 7l3 3-3 3",
  compress: "M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7",
  rotate: "M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5",
  reorder: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  watermark: "M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",
  extract: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM12 11v6M9 14l3 3 3-3",
  image: "M4 5h16v14H4zM4 15l4-4 5 5M14 14l2-2 4 4M15.5 8.5h.01",
  images: "M7 3h14v14H7zM3 7v14h14M7 13l3-3 4 4 2-2 5 5",
  text: "M4 6h16M4 12h16M4 18h10",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16v-5M12 8h.01",
  scan: "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 12h10M7 8h6M7 16h8",
  convert: "M4 7h13l-3-3M20 17H7l3 3",
  cv: "M5 3h14v18H5zM9 8a3 3 0 1 0 6 0 3 3 0 0 0-6 0M8 17c.7-2 2.2-3 4-3s3.3 1 4 3",
  sparkles: "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z",
  summary: "M5 4h14M5 9h14M5 14h9M5 19h6",
  translate: "M4 5h8M8 3v2M5.5 5c.5 3 2.5 6 6 8M11.5 5c-.6 3.5-3 7-7 9M13 21l4-10 4 10M14.5 17.5h5",
  exam: "M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12l2 2 4-4M8 17h8",
  office: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3",
  download: "M12 4v12M7 11l5 5 5-5M4 20h16",
  x: "M6 6l12 12M18 6L6 18",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  check: "M5 12.5l4.5 4.5L19 7.5",
  "chevron-right": "M9 6l6 6-6 6",
  "chevron-down": "M6 9l6 6 6-6",
  "arrow-up": "M12 19V5M6 11l6-6 6 6",
  "arrow-down": "M12 5v14M6 13l6 6 6-6",
  menu: "M4 7h16M4 12h16M4 17h16",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1.5v2M12 20.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1.5 12h2M20.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4",
  moon: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  alert: "M12 3l9.5 17h-19zM12 10v4M12 17h.01",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4",
  home: "M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4.2-6 8-6s7 2 8 6",
  plus: "M12 5v14M5 12h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  calendar: "M5 6h14v14H5zM5 10h14M9 3v5M15 3v5",
  camera: "M4 8h3l2-3h6l2 3h3v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  spinner: "M12 3a9 9 0 1 0 9 9",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
};

export function Icon({ name, className, ...rest }: { name: UiIcon } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className ?? "size-5"}
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export type { UiIcon };
