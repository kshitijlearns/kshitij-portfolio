"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Figure } from "../thread/stakeholders";

/** Extra scroll distance (px) spent drawing each horizontal detour. */
const BAND = 280;
/** Where the pen tip sits, as a fraction of the viewport height. */
const TIP_AT = 0.7;

/**
 * One piece of the thread. It is drawn while the pen (the point TIP_AT down the screen, in
 * article coordinates) moves from `from` to `to`. `sampled` pieces follow the pen's height
 * instead of drawing evenly; `loose` ones draw alongside the main line and never carry the tip.
 */
type Piece = { d: string; from: number; to: number; paint: boolean; width?: number; loose?: boolean; sampled?: boolean };
type Geo = { w: number; h: number; pieces: Piece[]; reveals: { name: string; at: number }[] };
type Figures = { SCALE: number; all: Record<string, Figure> };

const f = (n: number) => Math.round(n * 10) / 10;

/**
 * The case-study thread: a line down the right edge that draws in step with
 * scrolling. At every element marked `data-thread-line` (the flow diagrams)
 * it swings left and runs along that line before returning to the edge. Elements
 * marked `data-figure` are drawings (thread/stakeholders.ts) it makes one after another
 * on the way; anything marked `data-after-figure` shows once that drawing is complete.
 */
export function StudyThread() {
  const ref = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);
  const reduce = useReducedMotion();
  const [geo, setGeo] = useState<Geo | null>(null);

  // Build the pieces from the article's layout.
  useLayoutEffect(() => {
    const el = ref.current;
    const article = el?.parentElement;
    if (!el || !article) return;
    let figures: Figures | null = null;
    let live = true;
    let builtFor = 0; // viewport height the pacing was worked out for

    const build = () => {
      if (!live) return;
      const r = el.getBoundingClientRect();
      const w = r.width;
      const h = r.height;
      const vh = window.innerHeight;
      builtFor = vh;
      const gutter = parseFloat(getComputedStyle(article).getPropertyValue("--gutter")) || 24;
      const xR = w - Math.max(14, gutter * 0.55);
      const rr = 36;
      const pieces: Piece[] = [];
      const reveals: Geo["reveals"] = [];
      let y0 = 110;

      const spots = figures ? [...article.querySelectorAll<HTMLElement>("[data-figure]")] : [];
      let pen: { x: number; y: number } | null = null; // where the last drawing left off
      let clock = 0;
      spots.forEach((spot) => {
        const name = spot.dataset.figure!;
        const fig = figures!.all[name];
        if (!fig) return;
        const b = spot.getBoundingClientRect();
        const size = b.height;
        const left = b.left - r.left + (b.width - fig.width * size) / 2;
        const top = b.top - r.top;
        const k = size / figures!.SCALE;
        const at = (q: string) => {
          const [x, y] = q.split(",").map(Number);
          return { x: left + x * k, y: top + y * k };
        };
        const path = (points: string) => "M" + points.split(" ").map((q) => { const p = at(q); return `${f(p.x)},${f(p.y)}`; }).join(" L");
        const width = Math.min(2.4, Math.max(1.6, size / 250));
        const start = at(fig.main[0][3].split(" ", 1)[0]);
        const last = fig.main[fig.main.length - 1][3];
        const end = at(last.slice(last.lastIndexOf(" ") + 1));

        // When the pen starts drawing: tall drawings wait until more of them is on screen, so the
        // tip never runs off the bottom; short ones start a little early.
        const begin = top + Math.min(vh * 0.18, Math.max(vh * -0.06, size - vh * 0.44));

        // The way in: from the right edge for the first drawing, else from the previous one.
        let from: number;
        if (!pen) {
          const turn = top - vh * 0.17;
          pieces.push({ d: `M${f(xR)},${y0} V${f(turn)}`, from: y0, to: turn, paint: true, sampled: true });
          from = begin;
          const dx = xR - start.x;
          pieces.push({ d: `M${f(xR)},${f(turn)} C${f(xR)},${f(turn + (start.y - turn) * 0.9)} ${f(start.x + dx * 0.35)},${f(start.y - (start.y - turn) * 0.25)} ${f(start.x)},${f(start.y)}`, from: turn, to: from, paint: true });
        } else {
          from = Math.max(begin, clock + 60);
          const dy = start.y - pen.y;
          const d =
            w >= 1024
              ? `M${f(pen.x)},${f(pen.y)} C${f(pen.x + (start.x - pen.x) * 0.55)},${f(pen.y + dy * 0.12)} ${f(start.x - (start.x - pen.x) * 0.12)},${f(start.y - dy * 0.55)} ${f(start.x)},${f(start.y)}`
              : // Phones and tablets: down the right margin, past the texts under the drawing.
                `M${f(pen.x)},${f(pen.y)} C${f(xR)},${f(pen.y)} ${f(xR)},${f(pen.y + 20)} ${f(xR)},${f(pen.y + 80)} V${f(start.y - 90)} C${f(xR)},${f(start.y - 30)} ${f(start.x + 60)},${f(start.y - 50)} ${f(start.x)},${f(start.y)}`;
          pieces.push({ d, from: clock, to: from, paint: true });
        }

        // The drawing: starts as its top reaches the pen, complete once all of it is on screen.
        const to = Math.max(from + vh * 0.35, top + size - vh * 0.08);
        const time = (t: number) => from + (to - from) * t;
        fig.main.forEach(([paint, t0, t1, points]) => pieces.push({ d: path(points), from: time(t0), to: time(t1), paint: !!paint, width }));
        fig.loose.forEach(([, t0, t1, points]) => pieces.push({ d: path(points), from: time(t0), to: time(t1), paint: true, width, loose: true }));
        reveals.push({ name, at: to });
        pen = end;
        clock = to;
      });
      if (pen) {
        const { x, y } = pen as { x: number; y: number };
        // Swings out to the edge at once, to stay clear of the text under the drawing.
        const back = Math.max(y + vh * 0.3, clock + 60);
        pieces.push({ d: `M${f(x)},${f(y)} C${f(x - 5)},${f(y + 46)} ${f(xR)},${f(y - 4)} ${f(xR)},${f(y + vh * 0.16)} V${f(back)}`, from: clock, to: back, paint: true });
        y0 = back;
      }

      let d = `M${f(xR)},${f(y0)}`;
      if (w >= 768) {
        article.querySelectorAll<HTMLElement>("[data-thread-line]").forEach((line) => {
          const b = line.getBoundingClientRect();
          const y = b.top - r.top + b.height / 2;
          const left = b.left - r.left;
          const up = y - 90;
          d +=
            ` V${up - rr} Q${xR},${up} ${xR - rr},${up} H${left + rr} Q${left},${up} ${left},${up + rr}` +
            ` V${y - rr} Q${left},${y} ${left + rr},${y} H${xR - rr} Q${xR},${y} ${xR},${y + rr}`;
        });
      }
      d += ` V${h - 60}`;
      pieces.push({ d, from: y0, to: h, paint: true, sampled: true });
      setGeo({ w, h, pieces, reveals });
    };

    if (article.querySelector("[data-figure]"))
      import("../thread/stakeholders").then((m) => {
        figures = { SCALE: m.FIGURE_SCALE, all: m.STAKEHOLDERS };
        build();
      });
    else build();
    const rebuild = () => {
      if (figures || !article.querySelector("[data-figure]")) build();
    };
    // A phone's address bar sliding away is not worth a rebuild; a real change of height is.
    const onResize = () => {
      if (Math.abs(window.innerHeight - builtFor) > 120) rebuild();
    };
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(rebuild);
    ro.observe(article);
    document.fonts?.ready.then(rebuild);
    return () => {
      live = false;
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    };
  }, []);

  // Draw: every piece knows the stretch of pen travel it belongs to.
  useEffect(() => {
    const svg = svgRef.current;
    const article = ref.current?.parentElement;
    if (!geo || !svg || !article) return;
    const paths = [...svg.querySelectorAll("path")];
    const items = geo.pieces.map((piece, i) => {
      const el = paths[i];
      const len = el.getTotalLength();
      el.style.strokeDasharray = `${len} ${len + 10}`;
      return { ...piece, el, len, p: -1, keys: piece.sampled ? sample(el, len, piece.d) : null };
    });
    const reveals = geo.reveals.map(({ name, at }) => ({ at, els: [...article.querySelectorAll<HTMLElement>(`[data-after-figure="${name}"]`)] }));

    let raf = 0;
    const update = () => {
      raf = 0;
      const pen = reduce ? Infinity : -article.getBoundingClientRect().top + window.innerHeight * TIP_AT;
      let tip = null as (typeof items)[number] | null;
      for (const it of items) {
        const p = it.keys && pen !== Infinity ? it.keys(pen) : Math.min(1, Math.max(0, (pen - it.from) / Math.max(1, it.to - it.from)));
        if (p !== it.p) {
          it.p = p;
          if (it.paint) {
            it.el.style.strokeDashoffset = String(it.len * (1 - p));
            it.el.style.opacity = p > 0 ? "1" : "0"; // an undrawn line with round caps still paints a dot
          }
        }
        if (p > 0 && !it.loose) tip = it;
      }
      const dot = tipRef.current!;
      if (tip) {
        const at = tip.el.getPointAtLength(tip.len * tip.p);
        dot.setAttribute("cx", String(at.x));
        dot.setAttribute("cy", String(at.y));
      }
      dot.style.opacity = tip ? "1" : "0";
      for (const { at, els } of reveals) for (const n of els) n.dataset.shown = String(pen >= at);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [geo, reduce]);

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
      {geo && (
        <svg ref={svgRef} width={geo.w} height={geo.h} className="absolute inset-0 overflow-visible">
          {geo.pieces.map((p, i) => (
            <path key={i} d={p.d} fill="none" stroke={p.paint ? "var(--accent)" : "none"} strokeWidth={p.width ?? 1.6} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0 }} />
          ))}
          <circle ref={tipRef} r={6} fill="var(--paper)" stroke="var(--accent)" strokeWidth={1.6} style={{ opacity: 0 }} />
        </svg>
      )}
    </div>
  );
}

/**
 * How much of a page-edge piece is drawn for a pen height: each sample gets a monotonic key
 * (its y plus a share of BAND for horizontal travel), so detours cost extra scrolling.
 */
function sample(path: SVGPathElement, len: number, d: string) {
  const runs = (d.match(/H/g)?.length ?? 0) / 2;
  const pts: { at: number; y: number; across: number }[] = [];
  let across = 0;
  let prev = path.getPointAtLength(0);
  for (let s = 0; s < len + 6; s += 6) {
    const at = Math.min(s, len);
    const p = path.getPointAtLength(at);
    across += Math.abs(p.x - prev.x);
    prev = p;
    pts.push({ at, y: p.y, across });
  }
  const keys = pts.map((p) => p.y + (across ? (p.across / across) * BAND * runs : 0));
  return (pen: number) => {
    if (pen <= keys[0]) return 0;
    let lo = 0;
    let hi = keys.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (keys[mid] >= pen) hi = mid;
      else lo = mid + 1;
    }
    return len ? pts[lo].at / len : 1;
  };
}
