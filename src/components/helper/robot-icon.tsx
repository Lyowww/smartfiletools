import { useId } from "react";
import { cn } from "@/lib/core/cn";

/**
 * Fily the helper robot: a round head with a dark screen face, headphones, a glowing antenna and a folded
 * page corner, because he is made for files. The eyes blink and the antenna pulses (see globals.css).
 */
export function RobotIcon({ className, happy = false }: { className?: string; happy?: boolean }) {
  const id = useId();
  const shell = `${id}shell`;
  const trim = `${id}trim`;
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("sft-robot", className)}>
      <defs>
        <linearGradient id={shell} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9d4ff" />
        </linearGradient>
        <linearGradient id={trim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8f7bff" />
          <stop offset="1" stopColor="#35c3f5" />
        </linearGradient>
      </defs>
      <path d="M32 15V9" stroke={`url(#${trim})`} strokeWidth="3" strokeLinecap="round" />
      <circle className="sft-robot-light" cx="32" cy="7" r="4.5" fill="#5eead4" />
      <rect x="4" y="28" width="8" height="17" rx="4" fill={`url(#${trim})`} />
      <rect x="52" y="28" width="8" height="17" rx="4" fill={`url(#${trim})`} />
      <path d="M22 14h19l13 13v17a13 13 0 0 1-13 13H23a13 13 0 0 1-13-13V26a12 12 0 0 1 12-12z" fill={`url(#${shell})`} />
      <path d="M41 14l13 13H46a5 5 0 0 1-5-5z" fill={`url(#${trim})`} />
      <rect x="15" y="27" width="34" height="22" rx="11" fill="#171a3a" />
      <g className="sft-robot-eyes" fill="none" stroke="#6ee7ff" strokeLinecap="round">
        {happy ? (
          <path d="M21.5 37.5q3.5-5 7 0M35.5 37.5q3.5-5 7 0" strokeWidth="3" />
        ) : (
          <path d="M25 34.5v4M39 34.5v4" strokeWidth="5.5" />
        )}
      </g>
      <path d="M28 43.5q4 3 8 0" fill="none" stroke="#6ee7ff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="19.5" cy="43" r="2" fill="#ff8fc0" />
      <circle cx="44.5" cy="43" r="2" fill="#ff8fc0" />
    </svg>
  );
}
