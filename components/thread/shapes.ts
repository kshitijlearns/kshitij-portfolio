/**
 * Thread shapes. Each builder receives the pixel size of its container plus
 * the positions of any `data-anchor` elements inside it, and returns one or
 * more SVG paths. A path's `from`/`to` say which slice of the scroll progress
 * draws it, so several strands can draw one after another.
 *
 * Every scene enters and exits at x = EDGE·width, so the thread reads as one
 * continuous line running down the page.
 */

export type Pt = { x: number; y: number };
export type Box = Pt & { w: number; h: number };
export type Anchors = Record<string, Box>;
export type Strand = { d: string; from?: number; to?: number };
export type ShapeBuilder = (w: number, h: number, a: Anchors, variant: number) => Strand[];

export const EDGE = 0.88;

const f = (n: number) => Math.round(n * 10) / 10;

/** Smooth path through points (Catmull–Rom → cubic Bézier). */
export function smooth(points: Pt[], tension = 0.5): string {
  if (points.length < 2) return "";
  let d = `M${f(points[0].x)},${f(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const t = tension / 3;
    d += ` C${f(p1.x + (p2.x - p0.x) * t)},${f(p1.y + (p2.y - p0.y) * t)} ${f(p2.x - (p3.x - p1.x) * t)},${f(
      p2.y - (p3.y - p1.y) * t,
    )} ${f(p2.x)},${f(p2.y)}`;
  }
  return d;
}

/** Deterministic pseudo-random numbers so shapes match between server and client. */
export function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const P = (x: number, y: number): Pt => ({ x, y });

/* ------------------------------------------------------------------ */

const hero: ShapeBuilder = (w, h) => [
  {
    d: smooth([
      P(w * 0.4, -10),
      P(w * 0.33, h * 0.09),
      P(w * 0.14, h * 0.17),
      P(w * 0.1, h * 0.3),
      P(w * 0.3, h * 0.36),
      P(w * 0.62, h * 0.33),
      P(w * 0.6, h * 0.45),
      P(w * 0.2, h * 0.5),
      P(w * 0.01, h * 0.56),
      P(w * 0.08, h * 0.62),
      P(w * 0.55, h * 0.6),
      P(w * 0.97, h * 0.58),
      P(w * 0.97, h * 0.74),
      P(w * 0.9, h * 0.82),
      P(w * EDGE, h + 10),
    ]),
  },
];

const practice: ShapeBuilder = (w, h, a) => {
  const box = a.drawing ?? { x: w * 0.6, y: h * 0.15, w: w * 0.32, h: h * 0.7 };
  const cx = box.x + box.w / 2;
  const top = box.y;
  const bottom = box.y + box.h;
  const r = box.w / 2;
  return [
    {
      d: smooth(
        [
          P(w * EDGE, -10),
          P(w * EDGE, top * 0.6),
          P(cx + r * 0.1, top + box.h * 0.04),
          P(cx - r * 0.75, top + box.h * 0.18),
          P(cx - r * 0.95, top + box.h * 0.4),
          P(cx - r * 0.45, top + box.h * 0.62),
          P(cx - r * 0.2, top + box.h * 0.8),
          P(cx - r * 0.25, bottom),
          P(cx + r * 0.1, bottom + 20),
          P(cx + r * 0.3, bottom - 10),
          P(cx + r * 0.2, top + box.h * 0.8),
          P(cx + r * 0.45, top + box.h * 0.62),
          P(cx + r * 0.95, top + box.h * 0.4),
          P(cx + r * 0.8, top + box.h * 0.16),
          P(cx + r * 0.25, top + box.h * 0.02),
          P(cx - r * 0.2, top + box.h * 0.08),
          P(w * 0.97, h * 0.92),
          P(w * EDGE, h + 10),
        ],
        0.55,
      ),
    },
  ];
};

const capabilities: ShapeBuilder = (w, h, a) => {
  const orbit = a.orbit;
  const turn = a.turn;
  // Mobile: the orbit is hidden, so the thread just runs down the edge.
  if (!orbit || !turn || orbit.w === 0) return [{ d: `M${f(w * EDGE)},-10 V${f(h + 10)}` }];
  const R = orbit.w / 2;
  const cx = orbit.x + R;
  const cy = orbit.y + R;
  const jy = orbit.y;
  const yA = turn.y + turn.h / 2;
  const yB = Math.min(yA + (jy - yA) * 0.55, jy - 40);
  const xR = w * EDGE;
  const xL = w * 0.035;
  const r = Math.min(40, (yB - yA) / 2.5);

  const entry =
    `M${f(xR)},-10 V${f(yA - r)} Q${f(xR)},${f(yA)} ${f(xR - r)},${f(yA)} H${f(xL + r)} ` +
    `Q${f(xL)},${f(yA)} ${f(xL)},${f(yA + r)} V${f(yB - r)} Q${f(xL)},${f(yB)} ${f(xL + r)},${f(yB)} ` +
    `H${f(cx - r)} Q${f(cx)},${f(yB)} ${f(cx)},${f(yB + r)} V${f(jy)}`;

  // Arcs sweep 160° down each side of the orbit circle.
  const sweep = (160 * Math.PI) / 180;
  const end = (side: 1 | -1) => P(cx + side * R * Math.sin(sweep), cy - R * Math.cos(sweep));
  const left = end(-1);
  const right = end(1);
  const arc = (side: 1 | -1, p: Pt) => `M${f(cx)},${f(jy)} A${f(R)},${f(R)} 0 0 ${side === 1 ? 1 : 0} ${f(p.x)},${f(p.y)}`;

  return [
    { d: entry, from: 0, to: 0.45 },
    { d: arc(-1, left), from: 0.45, to: 0.85 },
    { d: arc(1, right) + ` C${f(right.x)},${f(right.y + 220)} ${f(xR)},${f(h - 260)} ${f(xR)},${f(h + 10)}`, from: 0.45, to: 1 },
  ];
};

/** Each project world gets its own meander, chosen by `variant`. */
const world: ShapeBuilder = (w, h, _a, v) => {
  const rand = rng(v * 97 + 13);
  const pts = [P(w * EDGE, -10)];
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const side = (i + v) % 2 === 0 ? 1 : -1;
    pts.push(P(w * (0.5 + side * (0.18 + rand() * 0.3)), h * (i / (n + 1)) + (rand() - 0.5) * h * 0.08));
  }
  pts.push(P(w * EDGE, h + 10));
  return [{ d: smooth(pts, 0.6) }];
};

/** Fingerprint: the thread drops in and winds into a tightening elliptical whorl. */
const fingerprint: ShapeBuilder = (w, h, a) => {
  const box = a.print ?? { x: w * 0.62, y: h * 0.1, w: w * 0.3, h: h * 0.8 };
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h * 0.5;
  const rx = box.w / 2;
  const ry = box.h / 2;
  const turns = 11;
  const steps = turns * 48;
  const rand = rng(7);
  const wobble = Array.from({ length: 8 }, () => rand() * 0.06);
  const pts: Pt[] = [P(w * EDGE, -10), P(w * EDGE, box.y * 0.5)];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = -Math.PI / 2 + t * turns * Math.PI * 2;
    const k = 1 - t * 0.9;
    const wob = 1 + wobble[i % 8] * Math.sin(ang * 3);
    pts.push(P(cx + Math.cos(ang) * rx * k * wob, cy + Math.sin(ang) * ry * k * wob * (1 - 0.15 * Math.sin(ang))));
  }
  let d = `M${f(pts[0].x)},${f(pts[0].y)}`;
  for (let i = 1; i < pts.length; i++) d += ` L${f(pts[i].x)},${f(pts[i].y)}`;
  return [{ d }];
};

export const SHAPES = { hero, practice, capabilities, world, fingerprint } satisfies Record<string, ShapeBuilder>;
export type ShapeName = keyof typeof SHAPES;
