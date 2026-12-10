import { LocalLink } from "@/i18n/provider";
import { cn } from "@/lib/core/cn";

/** "sf." monogram glyph (Inter Display Bold outlines), drawn on a 24-unit tile. */
export const SF_PATH = "M543 26Q337 26 202.5 -68.0Q68 -162 54 -332H344Q352 -263 402.0 -224.0Q452 -185 538 -185Q620 -185 667.0 -216.0Q714 -247 714 -296Q714 -338 677.5 -363.5Q641 -389 577 -402L392 -438Q78 -498 78 -746Q78 -896 199.0 -987.0Q320 -1078 526 -1078Q731 -1078 856.0 -982.0Q981 -886 985 -721H712Q711 -784 661.5 -826.5Q612 -869 534 -869Q458 -869 415.0 -836.5Q372 -804 372 -757Q372 -716 405.5 -690.0Q439 -664 500 -651L700 -612Q860 -581 935.5 -510.5Q1011 -440 1011 -323Q1011 -218 951.5 -139.5Q892 -61 786.5 -17.5Q681 26 543 26ZM1702.08 -1056V-825H1486.08V0H1192.08V-825H1001.08V-1056H1192.08V-1193Q1192.08 -1490 1535.08 -1490H1702.08V-1259H1602.08Q1538.08 -1259 1512.08 -1232.5Q1486.08 -1206 1486.08 -1143V-1056Z";

/**
 * The SmartFileTools mark: an Ink tile (Paper in dark mode) with a white "sf" and a small indigo square
 * as the full stop. The tile flips with the theme so it always contrasts with the page.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-8 overflow-visible", className)} aria-hidden>
      <rect width="24" height="24" rx="6.5" className="fill-[#0b0b0e] dark:fill-[#f4f4f6]" />
      <rect x=".25" y=".25" width="23.5" height="23.5" rx="6.25" fill="none" className="stroke-white/15 dark:stroke-black/10" strokeWidth=".5" />
      <path transform="translate(3.37 18.04) scale(0.00825)" d={SF_PATH} className="fill-[#f4f4f6] dark:fill-[#0b0b0e]" />
      <rect x="17.55" y="15.44" width="2.6" height="2.6" rx=".65" className="fill-[#7b7bff] dark:fill-[#5b5bf0]" />
      <path className="sft-logo-snow" fill="#fff" d="M.6 5.4C.2 2.2 2.6-.4 6-.3h12c3.4-.1 5.8 2.5 5.4 5.7-1.4.9-2.4-.7-3.9-.3-1.5.4-1.4 1.8-3.1 1.6-1.7-.2-1.6-2.4-4.4-2.4S8.9 6.5 7.3 6.6C5.7 6.7 5.9 4.8 4.4 4.7 2.900 4.600 2.200 6.200.6 5.4z" />
    </svg>
  );
}

/** Full logo: the mark with the lowercase name; the dot of the "i" is the same indigo square. */
export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <LocalLink href={href} className={cn("group flex items-center gap-2.5 rounded-xl", className)} aria-label="SmartFileTools home">
      <LogoMark className="size-8 transition duration-300 group-hover:scale-105" />
      <span className="whitespace-nowrap text-[17px] leading-none font-semibold tracking-[-0.025em] [font-variant-ligatures:none]" aria-hidden>
        smartf
        <span className="relative">
          {"ı"}
          <span className="absolute top-[0.05em] left-1/2 size-[0.22em] -translate-x-1/2 rounded-[0.05em] bg-accent" />
        </span>
        letools
      </span>
    </LocalLink>
  );
}
