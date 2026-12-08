/** Puts PDF lines in reading order; many CVs have two columns. Positions are page fractions. */
interface Line {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

function rows(lines: Line[]): string {
  const sorted = [...lines].sort((a, b) => a.y - b.y || a.x - b.x);
  const out: Line[][] = [];
  for (const l of sorted) {
    const row = out[out.length - 1];
    if (row && Math.abs(row[0]!.y - l.y) < l.h * 0.5) row.push(l);
    else out.push([l]);
  }
  return out.map((r) => r.sort((a, b) => a.x - b.x).map((l) => l.text.trim()).join("  |  ")).join("\n");
}

/** One page, split into its main text and a second column ("" when there is none). */
function columns(lines: Line[]): [string, string] {
  // A gutter: a vertical position that (almost) no line crosses, with real text on both sides.
  let best: { at: number; crossing: Line[]; left: Line[]; right: Line[] } | null = null;
  for (let at = 0.25; at <= 0.72; at += 0.01) {
    const left = lines.filter((l) => l.x + l.w <= at);
    const right = lines.filter((l) => l.x >= at);
    const crossing = lines.filter((l) => l.x < at && l.x + l.w > at);
    // Dates set against the right margin are not a column: a column starts its lines at one edge.
    const edge = right.filter((l) => Math.abs(l.x - Math.min(...right.map((r) => r.x))) < 0.03).length;
    if (left.length < 5 || right.length < 5 || edge < right.length * 0.5 || crossing.length > lines.length * 0.1) continue;
    if (!best || crossing.length < best.crossing.length) best = { at, left, right, crossing };
  }
  if (!best) return [rows(lines), ""];
  const top = Math.min(...[...best.left, ...best.right].map((l) => l.y));
  const header = best.crossing.filter((l) => l.y <= top);
  // With a narrow left column (a sidebar), the main column on the right is read first.
  const [first, second] = Math.min(...best.right.map((l) => l.x)) < 0.45 ? [best.right, best.left] : [best.left, best.right];
  return [[rows(header), rows([...first, ...best.crossing.filter((l) => l.y > top)])].filter(Boolean).join("\n"), rows(second)];
}

/** All pages' main text first, then the second columns, so a section isn't split by a sidebar. */
export function readingOrder(pages: Line[][]): string {
  const split = pages.map(columns);
  return [...split.map((p) => p[0]), ...split.map((p) => p[1])].filter(Boolean).join("\n");
}
