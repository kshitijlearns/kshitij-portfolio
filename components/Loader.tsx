"use client";

import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { markLoaderDone } from "./thread/loaded";
import { SIGNATURE as S } from "./thread/signature";

/**
 * Intro: the thread runs in from the left, writes the signature stroke by stroke,
 * then runs out to the right and the curtain lifts.
 *
 * The visible letters are the traced outline of scripts/signature/source.png.
 * A mask of centre-line strokes is drawn in pen order on top of it, so the
 * outline appears as if it is being written. Shown once per browser session;
 * skipped for reduced motion.
 *
 * Everything runs off one clock, and every piece stays fully hidden (opacity 0)
 * until the pen reaches it: a zero-length line with round caps still paints a dot,
 * which is what used to scatter red specks across the screen before the name.
 */

const LEAD = 0.55; // thread running in (s)
const WRITE = 2.1; // the name itself (s)
const FINISH = 0.35; // t-cross and dots (s)
const TAIL = 0.7; // thread running out (s)

// Give each stroke a share of WRITE proportional to its length, so the pen moves at a steady speed.
const total = S.strokes.reduce((n, s) => n + s.len, 0);
let clock = LEAD;
const timeline = S.strokes.map((s) => {
  const duration = Math.max(0.03, (s.len / total) * WRITE);
  const t = { delay: clock, duration };
  clock += duration;
  return t;
});
const WRITTEN = clock;
const END = WRITTEN + Math.max(FINISH, TAIL);

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeIn = (p: number) => p * p;
const easeOut = (p: number) => 1 - (1 - p) * (1 - p);
const crossAt = (i: number) => ({ delay: WRITTEN + i * 0.1, duration: 0.14 });
const dotAt = (i: number) => ({ delay: WRITTEN + 0.15 + i * 0.07, duration: 0.12 });
const TAIL_AT = { delay: WRITTEN - 0.05, duration: TAIL };

/** Show a pen stroke drawn to `p` (0–1); hidden entirely until it has begun. */
function paintStroke(el: SVGPathElement | null, p: number) {
  if (!el) return;
  el.setAttribute("stroke-dashoffset", String(1 - p));
  el.setAttribute("opacity", p > 0 ? "1" : "0");
}

export function Loader() {
  const [show, setShow] = useState(true);
  const maskId = `sig-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const clockT = useMotionValue(0);
  const strokes = useRef<(SVGPathElement | null)[]>([]);
  const crosses = useRef<(SVGPathElement | null)[]>([]);
  const dots = useRef<(SVGCircleElement | null)[]>([]);
  const lead = useRef<SVGPathElement>(null);
  const tail = useRef<SVGPathElement>(null);

  useMotionValueEvent(clockT, "change", (v) => {
    paintStroke(lead.current, easeIn(clamp01(v / LEAD)));
    timeline.forEach(({ delay, duration }, i) => paintStroke(strokes.current[i], clamp01((v - delay) / duration)));
    S.cross.forEach((_, i) => {
      const { delay, duration } = crossAt(i);
      paintStroke(crosses.current[i], easeOut(clamp01((v - delay) / duration)));
    });
    S.dots.forEach((d, i) => {
      const el = dots.current[i];
      const { delay, duration } = dotAt(i);
      const p = easeOut(clamp01((v - delay) / duration));
      el?.setAttribute("r", String(d.r * p));
      el?.setAttribute("opacity", p > 0 ? "1" : "0");
    });
    paintStroke(tail.current, easeOut(clamp01((v - TAIL_AT.delay) / TAIL_AT.duration)));
  });

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("intro-seen") === "1";
      sessionStorage.setItem("intro-seen", "1");
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduce) {
      setShow(false);
      markLoaderDone();
      return;
    }
    document.documentElement.style.overflow = "hidden";
    const run = animate(clockT, END, { duration: END, ease: "linear" });
    const t = setTimeout(() => setShow(false), (END + 0.45) * 1000);
    return () => {
      run.stop();
      clearTimeout(t);
    };
  }, [clockT]);

  // Every drawn piece starts invisible and undrawn; the clock reveals it.
  const hidden = { pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1, opacity: 0 } as const;
  const ink = { stroke: "white", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", ...hidden } as const;

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.documentElement.style.overflow = "";
        markLoaderDone();
      }}
    >
      {show && (
        <motion.div
          key="loader"
          data-loader
          aria-hidden="true"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-ink"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <svg
            viewBox={`0 0 ${S.width} ${S.height}`}
            className="w-[min(78vw,760px)] overflow-visible"
            fill="none"
          >
            <defs>
              <mask id={maskId} maskUnits="userSpaceOnUse" x={-20} y={-20} width={S.width + 40} height={S.height + 40}>
                {S.strokes.map((s, i) => (
                  <path key={i} ref={(el) => void (strokes.current[i] = el)} d={s.d} strokeWidth={s.w} {...ink} />
                ))}
                {S.cross.map((s, i) => (
                  <path key={`c${i}`} ref={(el) => void (crosses.current[i] = el)} d={s.d} strokeWidth={s.w} {...ink} />
                ))}
                {S.dots.map((d, i) => (
                  <circle key={`d${i}`} ref={(el) => void (dots.current[i] = el)} cx={d.x} cy={d.y} r={0} opacity={0} fill="white" />
                ))}
              </mask>
            </defs>

            {/* the thread, running into the first stroke */}
            <path ref={lead} d={S.lead} stroke="var(--accent)" strokeWidth={S.threadWidth} strokeLinecap="round" fill="none" {...hidden} />
            {/* the handwriting, revealed by the mask as it is written */}
            <path d={S.outline} fill="var(--accent)" fillRule="evenodd" mask={`url(#${maskId})`} />
            {/* and out the other side */}
            <path ref={tail} d={S.tail} stroke="var(--accent)" strokeWidth={S.threadWidth} strokeLinecap="round" fill="none" {...hidden} />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
