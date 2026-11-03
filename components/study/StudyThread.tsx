"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** Extra scroll distance (px) spent drawing each horizontal detour. */
const BAND = 280;
/** Where the pen tip sits, as a fraction of the viewport height. */
const TIP_AT = 0.7;

type Sample = { len: number; key: number; x: number; y: number };

/**
 * The case-study thread: a line down the right edge that draws in step with
 * scrolling. At every element marked `data-thread-line` (the flow diagrams)
 * it swings left and runs along that line before returning to the edge.
 */
export function StudyThread() {
  const ref = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);
  const reduce = useReducedMotion();
  const [geo, setGeo] = useState<{ w: number; h: number; d: string } | null>(null);
  const samples = useRef<Sample[]>([]);

  // Build the path from the article's layout.
  useLayoutEffect(() => {
    const el = ref.current;
    const article = el?.parentElement;
    if (!el || !article) return;
    const build = () => {
      const r = el.getBoundingClientRect();
      const w = r.width;
      const h = r.height;
      const gutter = parseFloat(getComputedStyle(article).getPropertyValue("--gutter")) || 24;
      const xR = w - Math.max(14, gutter * 0.55);
      const rr = 36;
      let d = `M${xR},110`;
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
      setGeo({ w, h, d });
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(article);
    document.fonts?.ready.then(build);
    return () => ro.disconnect();
  }, []);

  // Sample the path once per layout: each sample gets a monotonic "key" (y plus
  // a share of BAND for horizontal travel) that scrolling is matched against.
  useEffect(() => {
    const path = pathRef.current;
    if (!geo || !path) return;
    const L = path.getTotalLength();
    path.style.strokeDasharray = `${L} ${L}`;
    const pts: Sample[] = [];
    let horiz = 0;
    let prev = path.getPointAtLength(0);
    const runs = Math.max(1, (geo.d.match(/H/g)?.length ?? 0) / 2);
    let totalH = 0;
    for (let s = 0; s <= L; s += 6) {
      const p = path.getPointAtLength(s);
      totalH += Math.abs(p.x - prev.x);
      prev = p;
    }
    prev = path.getPointAtLength(0);
    for (let s = 0; s <= L; s += 6) {
      const p = path.getPointAtLength(s);
      horiz += Math.abs(p.x - prev.x);
      prev = p;
      pts.push({ len: s, x: p.x, y: p.y, key: p.y + (totalH ? (horiz / totalH) * BAND * runs : 0) });
    }
    samples.current = pts;

    let raf = 0;
    const update = () => {
      raf = 0;
      const article = ref.current!;
      const top = article.getBoundingClientRect().top;
      const all = samples.current;
      if (!all.length) return;
      let idx = all.length - 1;
      if (!reduce) {
        // First sample whose key reaches the pen position. Each detour costs
        // BAND px of extra scroll, so the tip trails the viewport slightly after it.
        const target = -top + window.innerHeight * TIP_AT;
        let lo = 0;
        let hi = all.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (all[mid].key >= target) hi = mid;
          else lo = mid + 1;
        }
        idx = lo;
      }
      const s = all[idx];
      path.style.strokeDashoffset = String(L - s.len);
      const tip = tipRef.current!;
      tip.setAttribute("cx", String(s.x));
      tip.setAttribute("cy", String(s.y));
      tip.style.opacity = s.len > 4 ? "1" : "0";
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
        <svg width={geo.w} height={geo.h} className="absolute inset-0 overflow-visible">
          <path ref={pathRef} d={geo.d} fill="none" stroke="var(--accent)" strokeWidth={1.6} strokeLinecap="round" />
          <circle ref={tipRef} r={6} fill="var(--paper)" stroke="var(--accent)" strokeWidth={1.6} style={{ opacity: 0 }} />
        </svg>
      )}
    </div>
  );
}
