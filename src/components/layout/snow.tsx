"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/core/cn";
import { useT } from "@/i18n/provider";

const KEY = "sft-snow";
const listeners = new Set<() => void>();
let chosen: boolean | null = null;

/** The visitor's saved choice; without one, snow falls unless they asked their system for less motion. */
function isOn(): boolean {
  if (chosen !== null) return chosen;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "on";
  } catch {
    /* storage unavailable */
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function setOn(next: boolean) {
  chosen = next;
  try {
    localStorage.setItem(KEY, next ? "on" : "off");
  } catch {
    /* the choice still applies for this visit */
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const useSnow = () => useSyncExternalStore(subscribe, isOn, () => false);

export function SnowToggle() {
  const t = useT();
  const on = useSnow();
  return (
    <button
      type="button"
      onClick={() => setOn(!on)}
      aria-pressed={on}
      aria-label={t.nav.snow}
      title={t.nav.snow}
      className={cn("grid size-9 shrink-0 sm:size-10 place-items-center rounded-xl transition hover:bg-accent-soft hover:text-fg", on ? "text-accent" : "text-muted")}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2v20M3.34 7l17.32 10M20.66 7 3.34 17M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5M3.5 10.5 7 9.1 6.5 5.4M20.5 13.5 17 14.9l.5 3.7M3.5 13.5 7 14.9l-.5 3.7M20.5 10.5 17 9.1l.5-3.7" />
        {!on && <path d="M3 3l18 18" strokeWidth="2.4" />}
      </svg>
    </button>
  );
}

/** Side branches of each crystal shape: [distance along the arm, branch length], as fractions of the arm. */
const SHAPES: [number, number][][] = [
  [[0.55, 0.36]],
  [[0.4, 0.3], [0.7, 0.22]],
  [[0.35, 0.22], [0.6, 0.34], [0.82, 0.16]],
];
const SPRITE = 64;

/** One six-armed snowflake, drawn once and then reused for every falling flake. */
function crystal(branches: [number, number][], color: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const arm = SPRITE / 2 - 3;
  g.translate(SPRITE / 2, SPRITE / 2);
  g.strokeStyle = color;
  g.lineWidth = 3.5;
  g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    g.moveTo(0, 0);
    g.lineTo(0, -arm);
    for (const [at, len] of branches) {
      // Branches leave the arm at 60°, as on real ice crystals.
      const y = -arm * at;
      const dx = arm * len * Math.sin(Math.PI / 3);
      const dy = arm * len * Math.cos(Math.PI / 3);
      g.moveTo(-dx, y - dy);
      g.lineTo(0, y);
      g.lineTo(dx, y - dy);
    }
    g.rotate(Math.PI / 3);
  }
  g.stroke();
  return c;
}

/** Falling snow and the drifts it has left. It never takes clicks and is left out of print. */
export function Snow() {
  const on = useSnow();
  useEffect(() => {
    document.documentElement.classList.toggle("snowing", on);
    return () => document.documentElement.classList.remove("snowing");
  }, [on]);
  return on ? (
    <>
      <Drift side="left" />
      <Drift side="right" />
      <SnowCanvas />
    </>
  ) : null;
}

/** A snowman standing waist-deep behind the front of the drift. */
function Snowman({ fill }: { fill: string }) {
  return (
    <g transform="translate(112 40)">
      <path d="M-14 28L-36 12M-28 18L-33 22M-29 17L-30 9M14 28L36 16M29 20L36 22M29 20L30 11" fill="none" stroke="#6b4a32" strokeWidth="2.6" strokeLinecap="round" />
      <circle cy="62" r="25" fill={fill} />
      <circle cy="29" r="18" fill={fill} />
      <circle cy="3" r="13" fill={fill} />
      <g fill="#252a3a">
        <circle cx="-4.5" cy="0" r="1.9" />
        <circle cx="5.5" cy="0" r="1.9" />
        <circle cx="-4" cy="10" r="1.1" />
        <circle cy="11.5" r="1.1" />
        <circle cx="4.5" cy="10" r="1.1" />
        <circle cy="26" r="2.2" />
        <circle cy="35" r="2.2" />
      </g>
      <path d="M1 3L17 6.5L1 8Z" fill="#f08a24" />
      {/* Scarf and hat. */}
      <path d="M-12 12Q0 19 12 12L13 17Q0 25-13 17Z" fill="#e0405a" />
      <path d="M6 18L13 38L6 40L1 20Z" fill="#c92f49" />
      <path d="M-9-10L-7-28Q0-31 7-28L9-10Z" fill="#2b3150" />
      <path d="M-16-9Q0-14 16-9Q0-5-16-9Z" fill="#2b3150" />
      <path d="M-8.4-15Q0-12 8.4-15L8.7-11Q0-8-8.7-11Z" fill="#e0405a" />
      <path d="M-8-28Q0-34 8-28Q3-25 0-27Q-3-25-8-28Z" fill="#fff" />
    </g>
  );
}

/** A fir with snow lying on each tier. */
function Fir({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <rect x="-4" y="-8" width="8" height="14" fill="#4b3626" />
      {[
        [0, 30],
        [-22, 24],
        [-42, 18],
      ].map(([base, half]) => (
        <g key={base} transform={`translate(0 ${base})`}>
          <path d={`M0 ${-half! - 8}L${half} -2Q0 6 ${-half!} -2Z`} className="fill-[#2f6b5e] dark:fill-[#1f4a48]" />
          <path d={`M0 ${-half! - 8}L${half! * 0.55} ${-half! * 0.42 - 4}Q${half! * 0.25} ${-half! * 0.3} 0 ${-half! * 0.45}Q${-half! * 0.25} ${-half! * 0.25} ${-half! * 0.55} ${-half! * 0.42 - 4}Z`} fill="#fff" />
          <path d={`M${half} -2Q${half! * 0.7} -6 ${half! * 0.45} -1M${-half!} -2Q${-half! * 0.7} -6 ${-half! * 0.45} -1`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

/** Glints on the drift: [x, y, size, twinkle delay in seconds]. */
const GLINTS = [
  [34, 92, 5, 0], [88, 128, 3.5, 1.3], [132, 112, 4, 2.4], [190, 158, 3, 0.7], [58, 160, 3.5, 1.9],
  [244, 166, 4, 3.1], [16, 138, 3, 2.8], [150, 172, 2.5, 0.4], [306, 176, 3, 1.6],
] as const;

/** Snow lying in a bottom corner. On phones it rests on top of the tab bar so the bar doesn't hide it. */
function Drift({ side }: { side: "left" | "right" }) {
  const id = (name: string) => `sft-drift-${side}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;
  // Long uneven slopes, highest in the corner, as wind leaves them.
  const back = "M0 200V46C22 34 46 36 66 54C86 70 106 62 130 76C158 92 176 88 202 108C232 130 262 126 298 150C334 172 372 176 430 200Z";
  const front = "M0 200V98C20 84 48 82 74 100C96 116 118 102 146 112C176 122 192 146 228 148C262 150 274 140 306 154C342 170 366 172 402 180C438 188 466 192 500 200Z";
  return (
    <svg
      viewBox="0 0 500 200"
      aria-hidden="true"
      className={cn(
        "sft-weather no-print pointer-events-none fixed overflow-visible bottom-[calc(4.6rem+env(safe-area-inset-bottom))] z-[41] h-auto w-[min(48vw,34rem)] drop-shadow-[0_-6px_16px_rgb(70_100_180/0.3)] sm:bottom-0 dark:drop-shadow-[0_-6px_22px_rgb(140_170_255/0.2)]",
        // The right drift is the left one mirrored.
        side === "left" ? "left-0" : "right-0 -scale-x-100",
      )}
    >
      <defs>
        <linearGradient id={id("back")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="[stop-color:#eef3ff] dark:[stop-color:#c3d0f0]" />
          <stop offset="1" className="[stop-color:#b7c9f0] dark:[stop-color:#5f74ad]" />
        </linearGradient>
        <linearGradient id={id("front")} x1="0.1" y1="0" x2="0.35" y2="1">
          <stop offset="0" className="[stop-color:#ffffff] dark:[stop-color:#ffffff]" />
          <stop offset="0.5" className="[stop-color:#f6f9ff] dark:[stop-color:#dbe5fb]" />
          <stop offset="1" className="[stop-color:#d3e0fa] dark:[stop-color:#8ea3d6]" />
        </linearGradient>
        <filter id={id("soft")} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <radialGradient id={id("ball")} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.65" stopColor="#e7eeff" />
          <stop offset="1" stopColor="#a5b9e8" />
        </radialGradient>
        {/* Fine grain, so the surface looks like powder rather than plastic. */}
        <filter id={id("grain")} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.56  0 0 0 0 0.85  0 0 0 -1.6 1" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <clipPath id={id("clip")}>
          <path d={front} />
        </clipPath>
      </defs>

      <path d={back} fill={url("back")} />
      {side === "left" ? (
        <Snowman fill={url("ball")} />
      ) : (
        <>
          <Fir x={78} y={100} size={1.05} />
          <Fir x={142} y={116} size={0.72} />
        </>
      )}
      <path d={front} fill={url("front")} />
      <g clipPath={url("clip")}>
        {/* Hollows in shadow and crests catching the light. */}
        <g filter={url("soft")}>
          <path d="M-10 150C40 128 86 150 130 146C168 142 196 168 240 170" fill="none" strokeWidth="18" className="stroke-[#a9bdee] opacity-45 dark:stroke-[#5c72b0] dark:opacity-60" />
          <path d="M150 192C214 170 268 192 330 188" fill="none" strokeWidth="14" className="stroke-[#a9bdee] opacity-40 dark:stroke-[#5c72b0] dark:opacity-50" />
          <path d="M-6 104C20 90 50 90 76 108M104 112C122 108 134 110 150 118M236 154C262 154 276 146 304 160" fill="none" strokeWidth="11" strokeLinecap="round" className="stroke-white" />
        </g>
        <path d={front} filter={url("grain")} opacity="0.35" />
      </g>

      <g className="fill-white">
        {GLINTS.map(([x, y, r, delay]) => (
          <path
            key={`${x}-${y}`}
            className="sft-glint"
            style={{ animationDelay: `${delay}s` }}
            d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
          />
        ))}
      </g>
    </svg>
  );
}

function SnowCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0;
    let h = 0;
    type Flake = { x: number; y: number; r: number; speed: number; phase: number; turn: number; spin: number; shape: number };
    let flakes: Flake[] = [];
    const flake = (y: number): Flake => {
      // Mostly small flakes with the occasional big one.
      const r = 4 + Math.random() ** 2 * 8;
      return {
        x: Math.random() * w,
        y,
        r,
        speed: 16 + r * 5,
        phase: Math.random() * Math.PI * 2,
        turn: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.2,
        shape: Math.floor(Math.random() * SHAPES.length),
      };
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(110, Math.round((w * h) / 12000));
      flakes = Array.from({ length: count }, () => flake(Math.random() * h));
    };
    resize();
    window.addEventListener("resize", resize);

    // White would vanish on the light theme, so it gets a soft blue.
    const dark = SHAPES.map((b) => crystal(b, "rgba(255,255,255,.85)"));
    const light = SHAPES.map((b) => crystal(b, "rgba(105,138,215,.75)"));
    const pointer = { x: -1000, y: -1000 };
    const move = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const leave = () => {
      pointer.x = pointer.y = -1000;
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);

    let last = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      // Capped so snow doesn't jump after the tab has been in the background.
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      const sprites = document.documentElement.classList.contains("dark") ? dark : light;
      // Slow gusts that rise, drop and change direction.
      const wind = Math.sin(now / 7000) * 22 + Math.sin(now / 2600) * 9;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]!;
        f.y += f.speed * dt;
        // Nearer (bigger) flakes are carried further by the same gust.
        f.x += (Math.sin(now / 1400 + f.phase) * 14 + wind * (f.r / 8)) * dt;
        const dx = f.x - pointer.x;
        const dy = f.y - pointer.y;
        const near = Math.hypot(dx, dy);
        if (near < 90 && near > 0) {
          const push = ((90 - near) / 90) * 190 * dt;
          f.x += (dx / near) * push;
          f.y += (dy / near) * push;
        }
        if (f.x > w + f.r) f.x = -f.r;
        else if (f.x < -f.r) f.x = w + f.r;
        f.turn += f.spin * dt;
        if (f.y - f.r > h) flakes[i] = flake(-f.r);
        ctx.save();
        // Small flakes read as far away.
        ctx.globalAlpha = 0.45 + 0.55 * ((f.r - 4) / 8);
        ctx.translate(f.x, f.y);
        ctx.rotate(f.turn);
        ctx.drawImage(sprites[f.shape]!, -f.r, -f.r, f.r * 2, f.r * 2);
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="sft-weather no-print pointer-events-none fixed inset-0 z-[45] h-full w-full" />;
}
