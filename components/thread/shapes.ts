/**
 * The home-page thread, one leg per section. All legs together form ONE
 * continuous line: every leg starts at (EDGE·width, 0) — exactly where the
 * previous leg ended — and finishes at (EDGE·width, height). A leg may split
 * into parallel strands that rejoin before it ends (the capabilities orbit). Only the hero
 * leg starts elsewhere (the beginning of the thread); About hands over to the knot leg in
 * the knot's own lane (see contactLane), and the knot leg ends
 * off-screen (its end).
 *
 * Builders receive their section's pixel size plus the section-local boxes of
 * any `data-anchor` elements inside it.
 */

import { BIRD } from "./bird";
import { IDEA, THINKER } from "./thinker";
import { TALK } from "./talk";

export type Pt = { x: number; y: number };
export type Box = Pt & { w: number; h: number };
export type Anchors = Record<string, Box>;
/** A piece of a leg. Strands with overlapping from/to ranges draw at the same time (the thread splits). */
/** `width` overrides the thread's stroke width for this strand (px). */
/** `speed` multiplies how fast the line glides while drawing this strand (dense drawings). */
export type Strand = { d: string; from?: number; to?: number; width?: number; speed?: number };
export type LegBuilder = (w: number, h: number, a: Anchors, variant: number, untangle: number) => Strand[];

export const EDGE = 0.88;

const f = (n: number) => Math.round(n * 10) / 10;
const P = (x: number, y: number): Pt => ({ x, y });

type Bez = [Pt, Pt, Pt, Pt];

/** Catmull–Rom through the points as cubic Bézier segments. */
function beziers(points: Pt[], tension = 0.5): Bez[] {
  const out: Bez[] = [];
  const t = tension / 3;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    // Handles follow the Catmull-Rom tangent, but are capped at half the segment so a short step
    // next to a long one can't overshoot into a loop.
    const seg = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const cap = (dx: number, dy: number) => {
      const m = Math.hypot(dx, dy);
      return m > seg / 2 && m > 0 ? [(dx * seg) / 2 / m, (dy * seg) / 2 / m] : [dx, dy];
    };
    const [ax, ay] = cap((p2.x - p0.x) * t, (p2.y - p0.y) * t);
    const [bx, by] = cap((p3.x - p1.x) * t, (p3.y - p1.y) * t);
    out.push([p1, P(p1.x + ax, p1.y + ay), P(p2.x - bx, p2.y - by), p2]);
  }
  return out;
}

/** Smooth path through points (Catmull–Rom → cubic Bézier). */
export function smooth(points: Pt[], tension = 0.5, move = true): string {
  if (points.length < 2) return "";
  let d = move ? `M${f(points[0].x)},${f(points[0].y)}` : "";
  for (const [, c1, c2, e] of beziers(points, tension)) d += ` C${f(c1.x)},${f(c1.y)} ${f(c2.x)},${f(c2.y)} ${f(e.x)},${f(e.y)}`;
  return d;
}

/** Points along the smooth curve through `points`, about `step` px apart. */
function sampled(points: Pt[], step = 2.5): Pt[] {
  const out: Pt[] = [points[0]];
  for (const [a, b, c, d] of beziers(points)) {
    const n = Math.max(1, Math.ceil((Math.hypot(b.x - a.x, b.y - a.y) + Math.hypot(c.x - b.x, c.y - b.y) + Math.hypot(d.x - c.x, d.y - c.y)) / step));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const u = 1 - t;
      out.push(P(u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x, u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y));
    }
  }
  return out;
}

/**
 * One continuous run of thread whose width changes along it. SVG strokes have a single width, so
 * the run is cut into short pieces wherever the width moves on; the pieces share end points and
 * round caps, so it reads as one line that swells or thins. `width(s)` gives the width at `s` px
 * along the run; the pieces split [from, to] of the leg between them by length.
 */
function tapered(dense: Pt[], width: (s: number) => number, from: number, to: number): Strand[] {
  const arc = [0];
  for (let i = 1; i < dense.length; i++) arc.push(arc[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y));
  const total = arc[arc.length - 1] || 1;
  const out: Strand[] = [];
  let start = 0;
  let wNow = width(0);
  const flush = (end: number) => {
    if (end <= start) return;
    out.push({
      d: polyline(dense.slice(start, end + 1)),
      from: from + ((to - from) * arc[start]) / total,
      to: from + ((to - from) * arc[end]) / total,
      width: Math.round(wNow * 100) / 100,
    });
    start = end;
  };
  for (let i = 1; i < dense.length; i++) {
    const w = width(arc[i]);
    if (Math.abs(w - wNow) > 0.05) {
      flush(i);
      wNow = w;
    }
  }
  flush(dense.length - 1);
  return out;
}

/** Arc length along `dense` at the point nearest `p`, searching only past `after` px. */
function arcAt(dense: Pt[], p: Pt, after = 0): number {
  let s = 0;
  let best = Infinity;
  let at = 0;
  for (let i = 1; i < dense.length; i++) {
    s += Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y);
    if (s < after) continue;
    const d = Math.hypot(dense[i].x - p.x, dense[i].y - p.y);
    if (d < best) [best, at] = [d, s];
  }
  return at;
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

/** Hero: from a dot under the initials, under the bird and up into it, through it, and down to the scroll cue. */
const BIRD_TILT = 75; // degrees clockwise: the bird flies level, head forward
/** The thread's stroke width (px). */
export const THREAD_WIDTH = 2.2;
const THREAD_THIN = 1.1; // stroke width while the thread draws the bird
const TAPER = 140; // px over which the thread thins into the bird and swells back out of it
const HERO_STOP = 0.7; // share of the hero leg drawn when the page is at the top (matches the pen at 70% of the screen)

const len = (pts: Pt[]) => pts.reduce((n, p, i) => (i ? n + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);

/** Drop points closer than `min` px to the last kept one, so a tiny step before a long run can't make the curve kink. */
function spaced(pts: Pt[], min = 6): Pt[] {
  const out: Pt[] = [pts[0]];
  for (const p of pts.slice(1, -1)) if (Math.hypot(p.x - out[out.length - 1].x, p.y - out[out.length - 1].y) >= min) out.push(p);
  const last = pts[pts.length - 1];
  if (out.length > 1 && Math.hypot(last.x - out[out.length - 1].x, last.y - out[out.length - 1].y) < min) out.pop();
  out.push(last);
  return out;
}

/** Double sharp turns (feather zigzags, the beak) so the curve turns crisply instead of overshooting. */
function cusped(pts: Pt[]): Pt[] {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const v1 = { x: b.x - a.x, y: b.y - a.y };
    const v2 = { x: c.x - b.x, y: c.y - b.y };
    const n = Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y);
    out.push(b);
    if (n && (v1.x * v2.x + v1.y * v2.y) / n < -0.2) out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const hero: LegBuilder = (w, h, a) => {
  const has = (b?: Box) => !!b && b.w > 0;
  const logo = has(a.logo) ? a.logo : { x: 24, y: 26, w: 46, h: 26 };
  const head = has(a.headline) ? a.headline : { x: w * 0.3, y: h * 0.55, w: w * 0.67, h: h * 0.3 };
  const cue = has(a.cue) ? a.cue : { x: w * 0.95, y: h * 0.95, w: 6, h: 6 };

  // The bird is tilted forward (BIRD_TILT), then sized and placed by its tilted outline:
  // above the headline, with the beak over the chosen letter (hero.birdOver).
  const tilt = (BIRD_TILT * Math.PI) / 180;
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const [cx, cy] = [BIRD.width / 2, 0.5];
  const turn = (pts: readonly (readonly number[])[]) =>
    pts.map(([x, y]) => [cx + (x - cx) * cos - (y - cy) * sin, cy + (x - cx) * sin + (y - cy) * cos]);
  const raw = { entry: turn(BIRD.entry), wing: turn(BIRD.wing), tail: turn(BIRD.tail), head: turn(BIRD.head) };
  const all = Object.values(raw).flat();
  const [minX, maxX] = [Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0]))];
  const [minY, maxY] = [Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[1]))];
  const top = Math.max(logo.y + logo.h + 40, h * 0.1);
  const k = Math.max(120, Math.min(h * 0.44, head.y - top - h * 0.065, w * 0.42 * ((maxY - minY) / (maxX - minX)))) / (maxY - minY);
  const bw = k * (maxX - minX);
  const over = has(a.headlineChar) ? a.headlineChar.x + a.headlineChar.w / 2 : head.x + head.w * 0.3;
  const [beakX] = turn([BIRD.beak])[0];
  const ox = Math.max(w * 0.2, Math.min(over - (beakX - minX) * k, w - bw - w * 0.04));
  const oy = head.y - h * 0.065 - k * (maxY - minY);
  const place = (pts: number[][]) => spaced(pts.map(([x, y]) => P(ox + (x - minX) * k, oy + (y - minY) * k)), 4);
  const entry = place(raw.entry);
  const wing = place(raw.wing);
  const tail = place(raw.tail);
  const body = place(raw.head);
  const e0 = entry[0]; // bottom of the sweep that rises into the tail, as in the drawing

  // In: a dot under the initials, a long low swoop, then straight up the sweep into the tail
  // (approached along the sweep's own direction, so it flows in from beneath whatever the tilt).
  const s = P(logo.x + logo.w * 0.85, logo.y + logo.h + 16);
  const run = e0.x - s.x;
  // Scoop under the tail along a low floor, then rise into the sweep.
  const floor = Math.min(e0.y + h * 0.035, head.y - h * 0.012);
  const lead = [
    s,
    P(s.x + run * 0.4, s.y + (floor - s.y) * 0.62),
    P(e0.x - bw * 0.32, floor),
    P(e0.x - bw * 0.08, floor - h * 0.004),
    e0,
  ];

  // Out: off the back to the right, down the right margin, ending just above the scroll cue's dot.
  const exit = body[body.length - 1];
  const rail = Math.min(w - 14, head.x + head.w + (w - head.x - head.w) * 0.55);
  const stop = P(cue.x + cue.w / 2, cue.y - 16);
  const out = [
    P(exit.x + (rail - exit.x) * 0.55, exit.y - h * 0.045),
    P(rail, exit.y + h * 0.02),
    P(rail + 2, (exit.y + stop.y) / 2),
    P(rail, stop.y - h * 0.08),
    stop,
  ];

  const leave = spaced([body[body.length - 1], ...out], 4);

  // Two continuous runs, each smoothed as one curve so there's no kink where the thread meets the bird:
  // in (lead + sweep into the tail), and head-and-out (crown, back wing, off the top wing, down to the cue).
  // The width eases between full and fine over TAPER px, so the change reads as one line.
  const ease = (x: number) => x * x * (3 - 2 * x);
  const lerp = (a: number, b: number, x: number) => a + (b - a) * ease(Math.min(1, Math.max(0, x)));
  const runIn = sampled([...lead, ...entry.slice(1)]);
  const sIn = arcAt(runIn, e0, len(lead) * 0.8);
  const runOut = sampled([...cusped(body), ...leave.slice(1)]);
  const sOut = arcAt(runOut, body[body.length - 1], len(body) * 0.9);

  const parts = [len(runIn), len(wing), len(runOut)];
  const total = parts.reduce((n, x) => n + x, 0);
  const at = (n: number) => (HERO_STOP * parts.slice(0, n).reduce((m, x) => m + x, 0)) / total;

  return [
    // in at full weight, fining down as it rises into the tail…
    ...tapered(runIn, (x) => lerp(THREAD_WIDTH, THREAD_THIN, (x - (sIn - TAPER)) / TAPER), 0, at(1)),
    // …splits at the tail: one strand up the back, round the wing and down the chest,
    // the other through the tail feathers and loop…
    { d: smooth(cusped(wing)), from: at(1), to: at(2), width: THREAD_THIN },
    { d: smooth(cusped(tail)), from: at(1), to: at(2), width: THREAD_THIN },
    // …rejoins at the belly, draws the head, and swells back to full weight as it leaves the top wing
    ...tapered(runOut, (x) => lerp(THREAD_THIN, THREAD_WIDTH, (x - sOut) / TAPER), at(2), HERO_STOP),
    // below the cue: hand over to the next section as you scroll
    { d: smooth([stop, P(stop.x + 8, cue.y + cue.h + 18), P(w * EDGE, h)]), from: HERO_STOP, to: 1 },
  ];
};

/**
 * Down the edge and across under the heading to the top of the orbit, where the
 * thread SPLITS: one strand runs down each side of the circle at the same time.
 * They JOIN at the bottom and continue as one line back to the edge.
 */
const capabilities: LegBuilder = (w, h, a) => {
  const orbit = a.orbit;
  const turn = a.turn;
  const xR = w * EDGE;
  if (!orbit || !turn || orbit.w === 0) return [{ d: `M${f(xR)},0 V${f(h)}` }];
  const R = orbit.w / 2;
  const cx = orbit.x + R;
  const cy = orbit.y + R;
  const top = cy - R;
  const bottom = cy + R;
  const yA = turn.y + turn.h / 2;
  const yB = Math.min(yA + (top - yA) * 0.55, top - 40);
  const xL = w * 0.035;
  const r = Math.max(8, Math.min(40, (yB - yA) / 2.5));

  const entry =
    `M${f(xR)},0 V${f(yA - r)} Q${f(xR)},${f(yA)} ${f(xR - r)},${f(yA)} H${f(xL + r)} ` +
    `Q${f(xL)},${f(yA)} ${f(xL)},${f(yA + r)} V${f(yB - r)} Q${f(xL)},${f(yB)} ${f(xL + r)},${f(yB)} ` +
    `H${f(cx - r)} Q${f(cx)},${f(yB)} ${f(cx)},${f(yB + r)} V${f(top)}`;
  const left = `M${f(cx)},${f(top)} A${f(R)},${f(R)} 0 0 0 ${f(cx)},${f(bottom)}`;
  const right = `M${f(cx)},${f(top)} A${f(R)},${f(R)} 0 0 1 ${f(cx)},${f(bottom)}`;
  const drop = Math.max(40, h - bottom);
  const exit =
    `M${f(cx)},${f(bottom)} C${f(cx)},${f(bottom + drop * 0.55)} ${f(xR)},${f(bottom + drop * 0.3)} ${f(xR)},${f(h)}`;

  return [
    { d: entry, from: 0, to: 0.35 },
    { d: left, from: 0.35, to: 0.85 },
    { d: right, from: 0.35, to: 0.85 },
    { d: exit, from: 0.85, to: 1 },
  ];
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
  return [{ d: smooth(pts, 0.6) }];
};

/**
 * About: the thread drops down the right margin into the tail of a single-line drawing
 * (two people talking across a table inside a big loop, see talk.ts) and draws it whole.
 * The line ends inside the drawing, so it leaves back along lines already drawn to the
 * bottom of the loop, then runs out underneath to the right margin.
 */
const talk: LegBuilder = (w, h, a) => {
  // Stacked (phones): the drawing's box sits below the paragraph. Read from the layout itself,
  // as the section is narrower than the viewport the CSS breakpoint sees by the scrollbar.
  const narrow = a.talk && a.copy ? a.talk.y > a.copy.y : w < 768;
  let box = a.talk && a.talk.w ? a.talk : narrow ? { x: w * 0.05, y: h * 0.7, w: w * 0.9, h: h * 0.2 } : { x: w * 0.56, y: h * 0.1, w: w * 0.4, h: h * 0.8 };
  // Beside the text, keep clear of the paragraph (wider than the heading on mid-size screens).
  if (!narrow && a.copy && a.copy.w) {
    const x = Math.max(box.x, a.copy.x + a.copy.w + Math.max(24, w * 0.02));
    box = { ...box, x, w: box.x + box.w - x };
  }
  const size = Math.min(box.h, box.w / TALK.width);
  const left = box.x + (box.w - TALK.width * size) / 2;
  const top = box.y + (box.h - size) / 2;
  const at = ([x, y]: readonly number[]) => P(left + x * size, top + y * size);
  const pts = TALK.line.map(at);
  const start = pts[0];
  const right = left + TALK.width * size;
  const bottom = top + size;

  // In: down a lane just right of the loop, then up into its tail from below.
  const xIn = w * EDGE;
  const lane = Math.min(w - 10, right + Math.max(18, w * 0.02));
  const entry = smooth(
    [P(xIn, 0), P(lane, Math.min(top * 0.5, 90)), P(lane, start.y), P(lane - size * 0.06, start.y + size * 0.16), P(start.x + size * 0.1, start.y + size * 0.12), start],
    0.5,
  );
  // Out: back over the drawn line, then below the drawing and across to the margin.
  const back = TALK.exit.map(at);
  const end = back[back.length - 1];
  const under = bottom + Math.max(16, size * 0.14);
  // Hand over to Contact in its lane, so the thread carries straight on down across the seam.
  const out = contactLane(w);
  const tail = smooth(
    [end, P(end.x - size * 0.05, end.y + size * 0.08), P(end.x + size * 0.2, under), P(Math.max(out - size * 0.3, end.x + size * 0.5), under), P(out, Math.max(under + 40, (under + h) / 2)), P(out, h)],
    0.5,
    false,
  );
  const line = (q: Pt[]) => q.slice(1).map((p) => `L${f(p.x)},${f(p.y)}`).join(" ");
  // Pace: the figure is due complete once the pen (70% down the screen) reaches its top, so
  // it finishes as soon as all of it is on screen (the tip may not run below 82% of the
  // screen) and well before the section reaches the top. The way out takes the rest.
  const drawn = Math.min(0.5, Math.max(0.15, top / h));
  const last = pts[pts.length - 1];
  return [
    { d: `${entry} ${line(pts)}`, from: 0, to: drawn, speed: 3 },
    { d: `M${f(last.x)},${f(last.y)} ${line(back)}${tail}`, from: drawn, to: 1 },
  ];
};

/**
 * The x at which the thread crosses from About into Contact: the channel just right of
 * Contact's drawing that it comes down (both sections are full width, so both legs agree).
 */
function contactLane(w: number) {
  const narrow = w < 768;
  // on phones the drawing is centred and at most 90% of the width wide
  const right = narrow ? (w + THINKER.width * w * 0.9) / 2 : w * 0.92;
  return Math.min(w - 10, right + Math.max(24, w * 0.035));
}

/**
 * The end of the thread: it drops down the right margin into the tail of a single-line
 * drawing (someone holding their head under a tangle of thoughts) and draws the whole
 * figure. `untangle` (0–1) morphs it, point by point, into a second drawing of someone
 * with a lit bulb above (see thinker.ts).
 */
const knot: LegBuilder = (w, h, _a, _v, untangle) => {
  const narrow = w < 768;
  // Size and place the drawings: right side on wide screens, low and centred on phones.
  const size = narrow ? Math.min(w * 0.9, h * 0.5) : Math.min(h * 0.6, w * 0.4);
  const right = narrow ? (w + THINKER.width * size) / 2 : w * 0.92;
  const left = right - THINKER.width * size;
  // baseline at 83% of the section, leaving room below for the "pull to untangle" hint
  const top = h * 0.83 - size;
  const tangle = THINKER.line.map(([x, y]) => P(left + x * size, top + y * size));

  // The idea drawing shares the tangle's baseline and right edge (centred on phones).
  // 86% of the tangle's height on wider screens (measured clear of all text at 1280–1920 wide); phones are width-limited.
  const ideaSize = Math.min(size * (narrow ? 0.78 : 0.86), (narrow ? w * 0.94 : w * 0.6) / IDEA.width);
  const ideaRight = narrow ? (w + IDEA.width * ideaSize) / 2 : right;
  const ideaLeft = ideaRight - IDEA.width * ideaSize;
  const ideaTop = top + size - ideaSize;
  const t = Math.min(1, Math.max(0, untangle));
  const pts =
    t > 0
      ? tangle.map((p, k) => {
          const [x, y] = IDEA.line[k];
          return P(p.x + (ideaLeft + x * ideaSize - p.x) * t, p.y + (ideaTop + y * ideaSize - p.y) * t);
        })
      : tangle;
  // Once fully morphed, the bulb's rays become separate strokes again.
  const lifts = t > 0.98 ? new Set<number>(IDEA.breaks) : null;
  const start = pts[0];

  // Come straight down a channel just right of the drawing (where About handed over), then
  // hook left into its tail, so the arriving thread never crosses the figure.
  const lane = contactLane(w);
  const entry = smooth(
    [P(lane, 0), P(lane, top + size * 0.35), P(lane, start.y - size * 0.12), start],
    0.5,
  );
  const body = pts
    .slice(1)
    .map((p, k) => `${lifts?.has(k + 1) ? "M" : "L"}${f(p.x)},${f(p.y)}`)
    .join(" ");
  return [{ d: entry + " " + body }];
};

export const LEGS = { hero, capabilities, world, talk, knot } satisfies Record<string, LegBuilder>;
export type LegName = keyof typeof LEGS;
