"use client";

import { animate, useMotionValue, useMotionValueEvent, useReducedMotion, type MotionValue } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { onLoaderDone } from "./loaded";
import { LEGS, THREAD_WIDTH, type Anchors, type LegName } from "./shapes";

/** Where the pen tip sits, as a fraction of the viewport height. */
const TIP_AT = 0.7;
/** Horizontal bands (fraction of width) where the thread passes OVER big titles. */
const WEAVE_BANDS: [number, number][] = [
  [0.12, 0.2],
  [0.44, 0.55],
  [0.74, 0.82],
];
/** Most strands drawing at once (the orbit splits into two). */
const MAX_TIPS = 2;

type Leg = { name: LegName; variant: number; top: number; w: number; h: number; anchors: Anchors; weave: boolean };
/** One drawable piece of the thread. `from`/`to` = slice of its leg's progress. */
type Piece = { leg: number; d: string; from: number; to: number; width?: number };

const UntangleContext = createContext<MotionValue<number> | null>(null);
/** 0 = knotted, 1 = pulled straight. Drive it from the contact section's drag area. */
export const useUntangle = () => useContext(UntangleContext);

/**
 * ONE thread for the whole home page. Every element marked `data-scene="<leg>"`
 * contributes a leg of the same line (see shapes.ts); the legs join end to end.
 * As you scroll, the line draws up to a pen tip that stays ~70% down the screen.
 * Where a leg splits into parallel strands, each strand gets its own tip until
 * they rejoin.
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
  const [pieces, setPieces] = useState<Piece[]>([]);

  const back = useRef<(SVGPathElement | null)[]>([]);
  const front = useRef<(SVGPathElement | null)[]>([]);
  const lengths = useRef<number[]>([]);
  const tips = useRef<(SVGCircleElement | null)[]>([]);
  const startDot = useRef<SVGCircleElement>(null);
  /** Elements marked data-reveal-at="<leg progress 0–1>": shown once the thread has drawn that far through their scene. */
  const reveals = useRef<{ el: HTMLElement; leg: number; at: number }[]>([]);

  // Measure every scene and build its leg.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const measure = () => {
      const r = root.getBoundingClientRect();
      const nextLegs: Leg[] = [];
      const nextPieces: Piece[] = [];
      const nextReveals: typeof reveals.current = [];
      root.querySelectorAll<HTMLElement>("[data-scene]").forEach((el) => {
        const b = el.getBoundingClientRect();
        const anchors: Anchors = {};
        el.querySelectorAll<HTMLElement>("[data-anchor]").forEach((n) => {
          const a = n.getBoundingClientRect();
          anchors[n.dataset.anchor!] = { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
        });
        // Text anchors: the box of the first match of `data-anchor-char` inside the element (x only is
        // reliable here, as heading lines may still be sliding in).
        el.querySelectorAll<HTMLElement>("[data-anchor-char]").forEach((n) => {
          const want = n.dataset.anchorChar;
          if (!want) return;
          const walk = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
          for (let t = walk.nextNode(); t; t = walk.nextNode()) {
            const i = t.textContent?.indexOf(want) ?? -1;
            if (i < 0) continue;
            const range = document.createRange();
            range.setStart(t, i);
            range.setEnd(t, i + want.length);
            const a = range.getBoundingClientRect();
            anchors[`${n.dataset.anchor}Char`] = { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
            break;
          }
        });
        // The header is fixed, so place the logo as it sits when the page is at the top.
        const logo = document.querySelector<HTMLElement>("[data-thread-start]");
        if (el.dataset.scene === "hero" && logo) {
          const a = logo.getBoundingClientRect();
          anchors.logo = { x: a.left - b.left, y: a.top - (b.top + window.scrollY), w: a.width, h: a.height };
        }
        const leg: Leg = {
          name: el.dataset.scene as LegName,
          variant: Number(el.dataset.variant ?? 0),
          top: b.top - r.top,
          w: b.width,
          h: b.height,
          anchors,
          weave: el.hasAttribute("data-weave"),
        };
        const i = nextLegs.push(leg) - 1;
        el.querySelectorAll<HTMLElement>("[data-reveal-at]").forEach((n) => {
          nextReveals.push({ el: n, leg: i, at: Number(n.dataset.revealAt) });
        });
        for (const s of LEGS[leg.name](leg.w, leg.h, anchors, leg.variant, 0)) {
          nextPieces.push({ leg: i, d: s.d, from: s.from ?? 0, to: s.to ?? 1, width: s.width });
        }
      });
      reveals.current = nextReveals;
      setSize({ w: r.width, h: r.height });
      setLegs(nextLegs);
      setPieces(nextPieces);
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
    if (!root || !pieces.length) return;
    const vh = window.innerHeight;
    const scrolled = -root.getBoundingClientRect().top;
    const max = root.offsetHeight - vh;
    // In the last screen of scrolling the pen speeds up so the thread finishes at the bottom.
    const endBoost = Math.min(1, Math.max(0, (scrolled - (max - vh)) / vh));
    // After the loader the pen glides from the top of the page to its scroll
    // position, so the line always grows from its start without gaps.
    const introP = reduce ? 1 : intro.get();
    const pen = reduce ? Infinity : (scrolled + vh * (TIP_AT + (1 - TIP_AT) * endBoost)) * introP;
    const knotOpen = untangle.get() > 0.001;
    if (startDot.current) startDot.current.style.opacity = introP > 0.001 ? "1" : "0";

    const active: { i: number; p: number }[] = [];
    pieces.forEach((piece, i) => {
      const leg = legs[piece.leg];
      const legP = Math.min(1, Math.max(0, (pen - leg.top) / leg.h));
      let p = Math.min(1, Math.max(0, (legP - piece.from) / (piece.to - piece.from)));
      if (leg.name === "knot" && knotOpen) p = 1;
      for (const el of [back.current[i], front.current[i]]) {
        if (!el) continue;
        el.style.strokeDashoffset = String(1 - p);
        el.style.opacity = p > 0.0005 ? "1" : "0";
      }
      if (p > 0 && p < 1) active.push({ i, p });
    });

    for (const { el, leg, at } of reveals.current) {
      const l = legs[leg];
      const shown = l && pen >= l.top + l.h * at ? "true" : "false";
      if (el.dataset.shown !== shown) el.dataset.shown = shown;
    }

    tips.current.forEach((t, k) => {
      if (!t) return;
      const a = active[k];
      const path = a && back.current[a.i];
      if (!a || !path) {
        t.style.opacity = "0";
        return;
      }
      const pt = path.getPointAtLength(a.p * (lengths.current[a.i] || path.getTotalLength()));
      t.setAttribute("cx", String(pt.x));
      t.setAttribute("cy", String(pt.y + legs[pieces[a.i].leg].top));
      t.style.opacity = "1";
    });
  }, [legs, pieces, reduce, intro, untangle]);

  useEffect(() => {
    lengths.current = back.current.map((p) => p?.getTotalLength() ?? 0);
    // Scroll events already arrive at most once per frame, so draw directly.
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  useEffect(() => onLoaderDone(() => void animate(intro, 1, { duration: 4.4, ease: [0.65, 0, 0.35, 1], delay: 0.15 })), [intro]);
  useMotionValueEvent(intro, "change", update);

  // Pulling the knot rewrites only the knot's path.
  useMotionValueEvent(untangle, "change", (k) => {
    const i = pieces.findIndex((p) => legs[p.leg].name === "knot");
    const el = back.current[i];
    if (i < 0 || !el) return;
    const leg = legs[pieces[i].leg];
    el.setAttribute("d", LEGS.knot(leg.w, leg.h, leg.anchors, leg.variant, k)[0].d);
    update();
  });

  const start = (() => {
    const m = pieces[0] && /^M(-?[\d.]+)[ ,](-?[\d.]+)/.exec(pieces[0].d);
    return m ? { x: Number(m[1]), y: Number(m[2]) } : null;
  })();

  const pathProps = {
    fill: "none",
    stroke: "var(--accent)",
    strokeWidth: THREAD_WIDTH,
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
          {pieces.map((piece, i) => (
            <path key={i} ref={(el) => void (back.current[i] = el)} d={piece.d} transform={`translate(0 ${legs[piece.leg].top})`} {...pathProps} strokeWidth={piece.width ?? pathProps.strokeWidth} />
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
            {pieces.map((piece, i) =>
              legs[piece.leg].weave ? (
                <path key={i} ref={(el) => void (front.current[i] = el)} d={piece.d} transform={`translate(0 ${legs[piece.leg].top})`} {...pathProps} strokeWidth={piece.width ?? pathProps.strokeWidth} />
              ) : null,
            )}
          </g>
          {/* where the thread begins: a dot under the initials */}
          {start && <circle ref={startDot} cx={start.x} cy={start.y + (legs[0]?.top ?? 0)} r={4.5} fill="var(--accent)" style={{ opacity: 0, transition: "opacity .3s" }} />}
          {Array.from({ length: MAX_TIPS }, (_, k) => (
            <circle key={k} ref={(el) => void (tips.current[k] = el)} r={6} fill="var(--ink)" stroke="var(--accent)" strokeWidth={1.6} style={{ opacity: 0 }} />
          ))}
        </svg>
      </div>
    </UntangleContext.Provider>
  );
}
