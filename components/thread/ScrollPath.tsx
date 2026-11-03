"use client";

import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type UseScrollOptions,
} from "framer-motion";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { onLoaderDone } from "./loaded";
import { SHAPES, type Anchors, type ShapeName } from "./shapes";

type Props = {
  shape: ShapeName;
  variant?: number;
  /** When the drawing starts/ends relative to the viewport (framer-motion scroll offsets). */
  offset?: UseScrollOptions["offset"];
  /** Fraction of the thread drawn automatically after the loader, before any scrolling. */
  intro?: number;
  /** Draw a second copy above the content, clipped into bands, so the thread weaves over and under. */
  weave?: boolean;
  /** Show the ring "pen tip" at the drawing end. */
  tip?: boolean;
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const WEAVE_BANDS: [number, number][] = [
  [0.12, 0.2],
  [0.44, 0.55],
  [0.74, 0.82],
];

/**
 * An absolutely-positioned SVG thread that draws itself as its parent section
 * scrolls through the viewport. Place it as the first child of a `relative isolate`
 * section; give the content `relative z-10` so the thread runs behind it.
 */
export function ScrollPath({ shape, variant = 0, offset = ["start 0.8", "end 0.45"], intro, weave, tip = true }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const clipId = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const [geo, setGeo] = useState<{ w: number; h: number; anchors: Anchors } | null>(null);

  // Measure the container and any data-anchor elements in the section.
  useLayoutEffect(() => {
    const el = ref.current;
    const section = el?.parentElement;
    if (!el || !section) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const anchors: Anchors = {};
      section.querySelectorAll<HTMLElement>("[data-anchor]").forEach((n) => {
        const b = n.getBoundingClientRect();
        anchors[n.dataset.anchor!] = { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height };
      });
      setGeo({ w: r.width, h: r.height, anchors });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  const strands = useMemo(
    () => (geo && geo.w > 0 ? SHAPES[shape](geo.w, geo.h, geo.anchors, variant) : []),
    [geo, shape, variant],
  );

  // Progress: scroll position, optionally preceded by an automatic intro draw.
  const { scrollYProgress } = useScroll({ target: ref, offset });
  const introMV = useMotionValue(intro ? 0 : 1);
  useEffect(() => {
    if (!intro) return;
    return onLoaderDone(() => {
      animate(introMV, 1, { duration: 2.4, ease: [0.65, 0, 0.35, 1], delay: 0.2 });
    });
  }, [intro, introMV]);
  const progress = useTransform([introMV, scrollYProgress], ([i, s]: number[]) => {
    if (!intro) return s;
    return i < 1 ? i * intro : intro + (1 - intro) * s;
  });

  const paths = useRef<(SVGPathElement | null)[]>([]);
  const fronts = useRef<(SVGPathElement | null)[]>([]);
  const tips = useRef<(SVGCircleElement | null)[]>([]);

  const apply = useCallback(
    (p: number) => {
      if (reduce) p = 1;
      strands.forEach((s, i) => {
        const from = s.from ?? 0;
        const to = s.to ?? 1;
        const sp = clamp((p - from) / (to - from));
        for (const el of [paths.current[i], fronts.current[i]]) {
          if (!el) continue;
          el.style.strokeDashoffset = String(1 - sp);
          el.style.opacity = sp > 0.001 ? "1" : "0";
        }
        const t = tips.current[i];
        const path = paths.current[i];
        if (t && path) {
          const pt = path.getPointAtLength(sp * path.getTotalLength());
          t.setAttribute("cx", String(pt.x));
          t.setAttribute("cy", String(pt.y));
          t.style.opacity = sp > 0.001 && sp < 0.999 ? "1" : "0";
        }
      });
    },
    [strands, reduce],
  );

  useEffect(() => apply(progress.get()), [apply, progress]);
  useMotionValueEvent(progress, "change", apply);

  const w = geo?.w ?? 0;
  const h = geo?.h ?? 0;
  const pathProps = {
    fill: "none",
    stroke: "var(--accent)",
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    pathLength: 1,
    strokeDasharray: "1 1",
    style: { strokeDashoffset: 1, opacity: 0 },
  };

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg className="absolute inset-0 z-0 overflow-visible" width={w} height={h} viewBox={`0 0 ${w || 1} ${h || 1}`}>
        {strands.map((s, i) => (
          <path key={i} ref={(el) => void (paths.current[i] = el)} d={s.d} {...pathProps} />
        ))}
        {tip &&
          strands.map((_, i) => (
            <circle
              key={i}
              ref={(el) => void (tips.current[i] = el)}
              r={6}
              fill="var(--bg)"
              stroke="var(--accent)"
              strokeWidth={1.6}
              style={{ opacity: 0 }}
            />
          ))}
      </svg>
      {weave && (
        <svg className="absolute inset-0 z-20 overflow-visible" width={w} height={h} viewBox={`0 0 ${w || 1} ${h || 1}`}>
          <defs>
            <clipPath id={clipId}>
              {WEAVE_BANDS.map(([a, b]) => (
                <rect key={a} x={a * w} y={0} width={(b - a) * w} height={h} />
              ))}
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            {strands.map((s, i) => (
              <path key={i} ref={(el) => void (fronts.current[i] = el)} d={s.d} {...pathProps} />
            ))}
          </g>
        </svg>
      )}
    </div>
  );
}
