"use client";

import { animate, useMotionValue, useMotionValueEvent, useReducedMotion, type MotionValue } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { onLoaderDone } from "./loaded";
import { LEGS, type Anchors, type LegName } from "./shapes";

/** Where the pen tip sits, as a fraction of the viewport height. */
const TIP_AT = 0.7;
/** Horizontal bands (fraction of width) where the thread passes OVER big titles. */
const WEAVE_BANDS: [number, number][] = [
  [0.12, 0.2],
  [0.44, 0.55],
  [0.74, 0.82],
];

type Leg = { name: LegName; variant: number; top: number; w: number; h: number; anchors: Anchors; weave: boolean; d: string };

const UntangleContext = createContext<MotionValue<number> | null>(null);
/** 0 = knotted, 1 = pulled straight. Drive it from the contact section's drag area. */
export const useUntangle = () => useContext(UntangleContext);

/**
 * ONE thread for the whole home page. Every element marked `data-scene="<leg>"`
 * contributes a leg of the same line (see shapes.ts); the legs join end to end.
 * As you scroll, the line draws up to a pen tip that stays ~70% down the screen.
 *
 * Layering: the line sits behind section content (scene backgrounds are
 * painted below it via `.scene::before`), and a clipped copy runs over the
 * hero and project titles so the thread weaves over and under the type.
 */
export function HomeThread({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const clipId = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const untangle = useMotionValue(0);
  const intro = useMotionValue(0);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [legs, setLegs] = useState<Leg[]>([]);

  const back = useRef<(SVGPathElement | null)[]>([]);
  const front = useRef<(SVGPathElement | null)[]>([]);
  const lengths = useRef<number[]>([]);
  const tip = useRef<SVGCircleElement>(null);

  // Measure every scene and build its leg.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const measure = () => {
      const r = root.getBoundingClientRect();
      const next: Leg[] = [];
      root.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => {
        const b = el.getBoundingClientRect();
        const anchors: Anchors = {};
        el.querySelectorAll<HTMLElement>("[data-anchor]").forEach((n) => {
          const a = n.getBoundingClientRect();
          anchors[n.dataset.anchor!] = { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
        });
        const name = el.dataset.scene as LegName;
        const variant = Number(el.dataset.variant ?? 0);
        next.push({
          name,
          variant,
          top: b.top - r.top,
          w: b.width,
          h: b.height,
          anchors,
          weave: el.hasAttribute("data-weave"),
          d: LEGS[name](b.width, b.height, anchors, variant, 0),
        });
      });
      setSize({ w: r.width, h: r.height });
      setLegs(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  // Draw: each leg fills while the pen point travels through its section.
  const update = useCallback(() => {
    const root = ref.current;
    if (!root || !legs.length) return;
    const vh = window.innerHeight;
    const top = root.getBoundingClientRect().top;
    const scrolled = -top;
    const max = root.offsetHeight - vh;
    // In the last screen of scrolling the pen speeds up so the thread finishes at the bottom.
    const endBoost = Math.min(1, Math.max(0, (scrolled - (max - vh)) / vh));
    // After the loader the pen glides from the top of the page to its scroll
    // position, so the line always grows from its start without gaps.
    const introP = reduce ? 1 : intro.get();
    const pen = reduce ? Infinity : (scrolled + vh * (TIP_AT + (1 - TIP_AT) * endBoost)) * introP;
    const knotOpen = untangle.get() > 0.001;

    let tipLeg = -1;
    let tipP = 0;
    legs.forEach((leg, i) => {
      let p = Math.min(1, Math.max(0, (pen - leg.top) / leg.h));
      if (leg.name === "knot" && knotOpen) p = 1;
      for (const el of [back.current[i], front.current[i]]) {
        if (!el) continue;
        el.style.strokeDashoffset = String(1 - p);
        el.style.opacity = p > 0.0005 ? "1" : "0";
      }
      if (p > 0 && p < 1) {
        tipLeg = i;
        tipP = p;
      }
    });

    const t = tip.current;
    const path = back.current[tipLeg];
    if (t && path && tipLeg >= 0) {
      const pt = path.getPointAtLength(tipP * (lengths.current[tipLeg] ?? path.getTotalLength()));
      t.setAttribute("cx", String(pt.x));
      t.setAttribute("cy", String(pt.y + legs[tipLeg].top));
      t.style.opacity = "1";
    } else if (t) {
      t.style.opacity = "0";
    }
  }, [legs, reduce, intro, untangle]);

  useEffect(() => {
    lengths.current = back.current.map((p) => p?.getTotalLength() ?? 0);
    let raf = 0;
    const onScroll = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          update();
        });
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [update]);

  useEffect(() => onLoaderDone(() => void animate(intro, 1, { duration: 2.2, ease: [0.65, 0, 0.35, 1], delay: 0.15 })), [intro]);
  useMotionValueEvent(intro, "change", update);

  // Pulling the knot rewrites only the last leg.
  useMotionValueEvent(untangle, "change", (k) => {
    const i = legs.findIndex((l) => l.name === "knot");
    const el = back.current[i];
    if (i < 0 || !el) return;
    const leg = legs[i];
    el.setAttribute("d", LEGS.knot(leg.w, leg.h, leg.anchors, leg.variant, k));
    update();
  });

  const pathProps = {
    fill: "none",
    stroke: "var(--accent)",
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    pathLength: 1,
    strokeDasharray: "1 1",
    style: { strokeDashoffset: 1, opacity: 0 },
  };

  return (
    <UntangleContext.Provider value={untangle}>
      <div ref={ref} className="relative isolate">
        <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0 -z-10 overflow-visible" width={size.w} height={size.h}>
          {legs.map((leg, i) => (
            <path key={`${leg.name}-${i}`} ref={(el) => void (back.current[i] = el)} d={leg.d} transform={`translate(0 ${leg.top})`} {...pathProps} />
          ))}
        </svg>

        {children}

        <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[15] overflow-visible" width={size.w} height={size.h}>
          <defs>
            <clipPath id={clipId}>
              {legs
                .filter((l) => l.weave)
                .flatMap((l) => WEAVE_BANDS.map(([a, b]) => <rect key={`${l.top}-${a}`} x={a * l.w} y={l.top} width={(b - a) * l.w} height={l.h} />))}
            </clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            {legs.map((leg, i) =>
              leg.weave ? (
                <path key={`${leg.name}-${i}`} ref={(el) => void (front.current[i] = el)} d={leg.d} transform={`translate(0 ${leg.top})`} {...pathProps} />
              ) : null,
            )}
          </g>
          <circle ref={tip} r={6} fill="var(--ink)" stroke="var(--accent)" strokeWidth={1.6} style={{ opacity: 0 }} />
        </svg>
      </div>
    </UntangleContext.Provider>
  );
}
