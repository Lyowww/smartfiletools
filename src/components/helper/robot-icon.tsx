import { useId } from "react";
import { cn } from "@/lib/core/cn";

/**
 * Fily the helper robot, redrawn for the glass look: a frosted file-shaped head with a folded corner,
 * a black glass visor, soft white eyes that blink and one quiet status light. In winter (the header's
 * snowflake switch) he wears a small scarf. Animations live in globals.css.
 */
export function RobotIcon({ className, happy = false }: { className?: string; happy?: boolean }) {
  const id = useId();
  const shell = `${id}shell`;
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("sft-robot overflow-visible", className)}>
      <defs>
        <linearGradient id={shell} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d4d8e1" />
        </linearGradient>
      </defs>
      <path d="M31 14V8" stroke="#8c919c" strokeWidth="2" strokeLinecap="round" />
      <circle className="sft-robot-light" cx="31" cy="6" r="3" fill="#34d399" />
      <rect x="6.5" y="30" width="4" height="11" rx="2" fill="#2b2e36" />
      <rect x="51.5" y="30" width="4" height="11" rx="2" fill="#2b2e36" />
      <path d="M19 14h19l13 13v19a12 12 0 0 1-12 12H23a12 12 0 0 1-12-12V22a8 8 0 0 1 8-8z" fill={`url(#${shell})`} stroke="#0b0b0e" strokeOpacity="0.08" />
      <path d="M38 14l13 13h-9a4 4 0 0 1-4-4z" fill="#b7bcc7" />
      <rect x="15.5" y="27" width="31" height="21" rx="10.5" fill="#0d0e12" />
      <rect x="17" y="28.5" width="12" height="2" rx="1" fill="#ffffff" opacity="0.12" />
      <g className="sft-robot-eyes" fill="none" stroke="#f2f2f4" strokeLinecap="round">
        {happy ? (
          <path d="M21.5 38.5q3-4 6 0M34.5 38.5q3-4 6 0" strokeWidth="2.6" />
        ) : (
          <path d="M24.75 35.25v3.5M37.25 35.25v3.5" strokeWidth="4.5" />
        )}
      </g>
      <g className="sft-logo-snow">
        <path d="M13 49.5c5 3.5 31 3.5 36 0v4.5c-5 3.5-31 3.5-36 0z" fill="#a9cdf2" />
        <path d="M38 53.5h5l1.5 8.5H39z" fill="#8dbbe9" />
      </g>
    </svg>
  );
}
