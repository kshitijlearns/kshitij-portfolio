/**
 * The home-page thread, one leg per section. All legs together form ONE
 * continuous line: every leg starts at (EDGE·width, 0) — exactly where the
 * previous leg ended — and finishes at (EDGE·width, height). Only the hero
 * leg starts elsewhere (the beginning of the thread) and the knot leg ends
 * off-screen (its end).
 *
 * Builders receive their section's pixel size plus the section-local boxes of
 * any `data-anchor` elements inside it.
 */

export type Pt = { x: number; y: number };
export type Box = Pt & { w: number; h: number };
export type Anchors = Record<string, Box>;
export type LegBuilder = (w: number, h: number, a: Anchors, variant: number, untangle: number) => string;

export const EDGE = 0.88;

const f = (n: number) => Math.round(n * 10) / 10;
const P = (x: number, y: number): Pt => ({ x, y });

/** Smooth path through points (Catmull–Rom → cubic Bézier). */
export function smooth(points: Pt[], tension = 0.5, move = true): string {
  if (points.length < 2) return "";
  let d = move ? `M${f(points[0].x)},${f(points[0].y)}` : "";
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

const polyline = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${f(p.x)},${f(p.y)}`).join(" ");

/** Deterministic pseudo-random numbers so shapes match between renders. */
export function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ------------------------------------------------------------------ */

const hero: LegBuilder = (w, h) =>
  smooth([
    P(w * 0.4, 0),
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
    P(w * 0.9, h * 0.86),
    P(w * EDGE, h),
  ]);

const practice: LegBuilder = (w, h, a) => {
  const box = a.drawing && a.drawing.w ? a.drawing : { x: w * 0.55, y: h * 0.2, w: w * 0.4, h: h * 0.6 };
  const cx = box.x + box.w / 2;
  const top = box.y;
  const r = box.w / 2;
  const at = (fx: number, fy: number) => P(cx + r * fx, top + box.h * fy);
  return smooth(
    [
      P(w * EDGE, 0),
      P(w * EDGE, top * 0.55),
      at(0.15, 0.03),
      at(-0.75, 0.18),
      at(-0.95, 0.4),
      at(-0.45, 0.62),
      at(-0.2, 0.8),
      at(-0.25, 1),
      at(0.1, 1.03),
      at(0.3, 0.98),
      at(0.2, 0.8),
      at(0.45, 0.62),
      at(0.95, 0.4),
      at(0.8, 0.16),
      at(0.25, 0.02),
      at(-0.15, 0.1),
      P(w * 0.96, h * 0.9),
      P(w * EDGE, h),
    ],
    0.55,
  );
};

/** Down the edge, across under the heading, then one full loop around the orbit. */
const capabilities: LegBuilder = (w, h, a) => {
  const orbit = a.orbit;
  const turn = a.turn;
  const xR = w * EDGE;
  if (!orbit || !turn || orbit.w === 0) return `M${f(xR)},0 V${f(h)}`;
  const R = orbit.w / 2;
  const cx = orbit.x + R;
  const cy = orbit.y + R;
  const jy = orbit.y;
  const yA = turn.y + turn.h / 2;
  const yB = Math.min(yA + (jy - yA) * 0.55, jy - 40);
  const xL = w * 0.035;
  const r = Math.max(8, Math.min(40, (yB - yA) / 2.5));

  // Leave the circle on the upper right (40° from top) and head back to the edge.
  const out = (40 * Math.PI) / 180;
  const ex = cx + R * Math.sin(out);
  const ey = cy - R * Math.cos(out);

  return (
    `M${f(xR)},0 V${f(yA - r)} Q${f(xR)},${f(yA)} ${f(xR - r)},${f(yA)} H${f(xL + r)} ` +
    `Q${f(xL)},${f(yA)} ${f(xL)},${f(yA + r)} V${f(yB - r)} Q${f(xL)},${f(yB)} ${f(xL + r)},${f(yB)} ` +
    `H${f(cx - r)} Q${f(cx)},${f(yB)} ${f(cx)},${f(yB + r)} V${f(jy)} ` +
    // counter-clockwise: down the left side, round the bottom, up the right side
    `A${f(R)},${f(R)} 0 1 0 ${f(ex)},${f(ey)} ` +
    `C${f(ex + R * 0.5)},${f(ey + R * 0.35)} ${f(xR)},${f(cy)} ${f(xR)},${f(cy + R * 0.6)} V${f(h)}`
  );
};

/** Each project world gets its own meander, chosen by `variant`. */
const world: LegBuilder = (w, h, _a, v) => {
  const rand = rng(v * 97 + 13);
  const pts = [P(w * EDGE, 0)];
  const n = 5;
  for (let i = 1; i <= n; i++) {
    const side = (i + v) % 2 === 0 ? 1 : -1;
    pts.push(P(w * (0.5 + side * (0.18 + rand() * 0.3)), h * (i / (n + 1)) + (rand() - 0.5) * h * 0.08));
  }
  pts.push(P(w * EDGE, h));
  return smooth(pts, 0.6);
};

/** Fingerprint: winds inward, then back out between its own rings, and leaves. */
const fingerprint: LegBuilder = (w, h, a) => {
  const box = a.print && a.print.w ? a.print : { x: w * 0.6, y: h * 0.1, w: w * 0.34, h: h * 0.8 };
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h * 0.5;
  const rx = box.w / 2;
  const ry = box.h / 2;
  const turns = 6;
  const per = 56;
  const gap = 0.9 / turns; // radial spacing per turn
  const pts: Pt[] = [P(w * EDGE, 0), P(w * EDGE, box.y * 0.6)];
  const ring = (k: number, ang: number) => {
    const wob = 1 + 0.03 * Math.sin(ang * 3 + 1);
    return P(cx + Math.cos(ang) * rx * k * wob, cy + Math.sin(ang) * ry * k * wob * (1 - 0.12 * Math.sin(ang)));
  };
  // inward
  for (let i = 0; i <= turns * per; i++) {
    const t = i / per;
    pts.push(ring(1 - gap * t, -Math.PI / 2 + t * Math.PI * 2));
  }
  // outward, half a ring further out so the strands interleave
  for (let i = 0; i <= turns * per; i++) {
    const t = i / per;
    pts.push(ring(0.1 + gap * 0.5 + gap * t, -Math.PI / 2 + Math.PI + t * Math.PI * 2));
  }
  const last = pts[pts.length - 1];
  pts.push(P((last.x + w * EDGE) / 2, (last.y + h) / 2), P(w * EDGE, h));
  return polyline(pts);
};

/** The end of the thread: a knot. `untangle` (0–1) pulls it into a straight line. */
const LOOPS = 26;
const knot: LegBuilder = (w, h, _a, _v, untangle) => {
  const rand = rng(42);
  const xIn = w * EDGE;
  const cx = w * (w < 768 ? 0.55 : 0.74);
  const cy = h * 0.46;
  const rx = w * (w < 768 ? 0.3 : 0.18);
  const pts: Pt[] = [P(xIn, 0), P(xIn, h * 0.12)];
  for (let i = 0; i < LOOPS; i++) {
    const ang = rand() * Math.PI * 2;
    const r = 0.35 + rand() * 0.65;
    pts.push(P(cx + Math.cos(ang) * rx * r, cy + Math.sin(ang) * h * 0.3 * r));
  }
  pts.push(P(w * 0.95, h * 0.84), P(w + 30, h * 0.88));
  if (untangle > 0) {
    const n = pts.length;
    const x0 = w * 0.3;
    for (let i = 2; i < n; i++) {
      const lx = x0 + ((w + 30 - x0) * (i - 2)) / (n - 3);
      const ly = h * 0.62 + Math.sin(i * 0.9) * 5;
      pts[i] = P(pts[i].x + (lx - pts[i].x) * untangle, pts[i].y + (ly - pts[i].y) * untangle);
    }
    pts[1] = P(xIn, h * 0.12 + (h * 0.4 - h * 0.12) * untangle);
  }
  return smooth(pts, 0.75);
};

export const LEGS = { hero, practice, capabilities, world, fingerprint, knot } satisfies Record<string, LegBuilder>;
export type LegName = keyof typeof LEGS;
