/**
 * The page's calm, animated background: soft glossy fields and thin curved lines with points of light
 * travelling along them. Pure SVG and CSS (no JavaScript), behind everything, never in the way of clicks.
 * Colours come from --bd-* tokens, so it follows the light/dark theme and the winter switch.
 */
const LINES = [
  "M-120 560C300 80 920 0 1580 420",
  "M-120 600C320 130 940 50 1580 480",
  "M120 1000C300 660 760 540 1580 620",
  "M-80 880C420 580 1000 720 1560 320",
];

const SPARKS = [
  { d: LINES[0], dash: "90 1700", dur: "9s", delay: "0s" },
  { d: LINES[3], dash: "120 1700", dur: "13s", delay: "-5s" },
  { d: LINES[2], dash: "70 1700", dur: "11s", delay: "-8s" },
];

export function Backdrop() {
  return (
    <div aria-hidden className="sft-backdrop no-print">
      <div className="sft-backdrop-gloss" style={{ width: "70vmax", height: "34vmax", left: "-18vmax", top: "4vmax" }} />
      <div className="sft-backdrop-gloss" style={{ width: "58vmax", height: "28vmax", right: "-16vmax", top: "48vh", animationDuration: "32s", animationDelay: "-12s", animationDirection: "alternate-reverse" }} />
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
        <defs>
          <linearGradient id="sft-bd-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" className="sft-bd-stop" stopOpacity="0" />
            <stop offset="0.5" className="sft-bd-stop" stopOpacity="1" />
            <stop offset="1" className="sft-bd-stop" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="sft-bd-lines">
          <g opacity="0.45" style={{ filter: "blur(9px)" }}>
            <path d={LINES[0]} stroke="url(#sft-bd-grad)" strokeWidth="36" />
            <path d={LINES[3]} stroke="url(#sft-bd-grad)" strokeWidth="46" />
          </g>
          <path d={LINES[0]} stroke="url(#sft-bd-grad)" strokeWidth="1.2" />
          <path d={LINES[1]} stroke="url(#sft-bd-grad)" strokeWidth="0.7" />
          <path d={LINES[2]} stroke="url(#sft-bd-grad)" strokeWidth="0.9" />
          <path d={LINES[3]} stroke="url(#sft-bd-grad)" strokeWidth="1.3" />
        </g>
        {SPARKS.map((s) => (
          <path key={s.d} d={s.d} className="sft-bd-spark" strokeWidth="1.6" strokeDasharray={s.dash} style={{ animationDuration: s.dur, animationDelay: s.delay }} />
        ))}
      </svg>
    </div>
  );
}
