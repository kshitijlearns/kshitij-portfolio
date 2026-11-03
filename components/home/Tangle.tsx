"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { EDGE, rng, smooth, type Pt } from "../thread/shapes";

const LOOPS = 26;

/**
 * The closing knot: the thread falls in from the top and tangles. Drag across it
 * (mouse or touch) to pull it straight; let go and it springs back into a knot.
 */
export function Tangle({ hint }: { hint: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0, left: 0 });
  const t = useMotionValue(0); // 0 = tangled, 1 = straight
  const reduce = useReducedMotion();
  const drag = useRef<{ x: number; t0: number } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current!;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const section = el.parentElement!.getBoundingClientRect();
      setSize({ w: r.width, h: r.height, left: r.left - section.left });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.parentElement!);
    return () => ro.disconnect();
  }, []);

  // Tangled and straight positions for every control point.
  const { knot, line } = useMemo(() => {
    const { w, h, left } = size;
    if (!w) return { knot: [] as Pt[], line: [] as Pt[] };
    const xIn = (left + w) * EDGE - left; // the page-wide thread column, in local coords
    const rand = rng(42);
    const cx = w * 0.55;
    const cy = h * 0.46;
    const knot: Pt[] = [{ x: xIn, y: -10 }, { x: xIn, y: h * 0.12 }];
    for (let i = 0; i < LOOPS; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.35 + rand() * 0.65;
      knot.push({ x: cx + Math.cos(a) * w * 0.36 * r, y: cy + Math.sin(a) * h * 0.3 * r });
    }
    knot.push({ x: w * 0.9, y: h * 0.86 }, { x: w + 20, y: h * 0.9 });
    const n = knot.length;
    const line = knot.map((_, i) => ({
      x: i < 2 ? knot[i].x : -20 + ((w + 40) * (i - 2)) / (n - 3),
      y: i < 2 ? knot[i].y : h * 0.62 + Math.sin(i * 0.9) * 6,
    }));
    line[1] = { x: xIn, y: h * 0.4 };
    return { knot, line };
  }, [size]);

  const build = (k: number) =>
    smooth(
      knot.map((p, i) => ({ x: p.x + (line[i].x - p.x) * k, y: p.y + (line[i].y - p.y) * k })),
      0.75,
    );

  useMotionValueEvent(t, "change", (k) => pathRef.current?.setAttribute("d", build(k)));

  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" && e.isPrimary === false) return;
    drag.current = { x: e.clientX, t0: t.get() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    t.stop();
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const dx = Math.abs(e.clientX - drag.current.x);
    t.set(Math.min(1, drag.current.t0 + dx / (size.w * 0.7)));
  };
  const onUp = () => {
    if (!drag.current) return;
    drag.current = null;
    animate(t, 0, reduce ? { duration: 0 } : { type: "spring", stiffness: 60, damping: 9 });
  };

  return (
    <div ref={ref} className="absolute inset-y-0 right-0 z-0 w-full md:w-[58%]">
      <svg
        aria-hidden="true"
        width={size.w}
        height={size.h}
        className="absolute inset-0 overflow-visible"
      >
        {knot.length > 0 && (
          <motion.path
            ref={pathRef}
            d={build(0)}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={2.2}
            strokeLinecap="round"
            initial={{ pathLength: reduce ? 1 : 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, margin: "0px 0px -20% 0px" }}
            transition={{ duration: 3, ease: [0.65, 0, 0.35, 1] }}
          />
        )}
      </svg>
      {/* Grab area over the knot */}
      <div
        role="presentation"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        data-cursor="Pull"
        className="absolute left-[15%] top-[18%] h-[58%] w-[80%] cursor-grab touch-pan-y active:cursor-grabbing"
      />
      <p className="kicker absolute bottom-24 right-0 hidden items-center gap-3 text-muted md:flex">
        <span aria-hidden="true">←</span>
        {hint}
        <span aria-hidden="true">→</span>
      </p>
    </div>
  );
}
