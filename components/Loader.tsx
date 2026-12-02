"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useState } from "react";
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

export function Loader() {
  const [show, setShow] = useState(true);
  const maskId = `sig-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;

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
    const t = setTimeout(() => setShow(false), (END + 0.45) * 1000);
    return () => clearTimeout(t);
  }, []);

  const ink = { stroke: "white", fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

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
                  <motion.path
                    key={i}
                    d={s.d}
                    strokeWidth={s.w}
                    {...ink}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{
                      pathLength: { ...timeline[i], ease: "linear" },
                      opacity: { delay: timeline[i].delay, duration: 0.01 },
                    }}
                  />
                ))}
                {S.cross.map((s, i) => (
                  <motion.path
                    key={`c${i}`}
                    d={s.d}
                    strokeWidth={s.w}
                    {...ink}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{
                      pathLength: { delay: WRITTEN + i * 0.1, duration: 0.14, ease: "easeOut" },
                      opacity: { delay: WRITTEN + i * 0.1, duration: 0.01 },
                    }}
                  />
                ))}
                {S.dots.map((d, i) => (
                  <motion.circle
                    key={`d${i}`}
                    cx={d.x}
                    cy={d.y}
                    r={d.r}
                    fill="white"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{ transformOrigin: `${d.x}px ${d.y}px` }}
                    transition={{ delay: WRITTEN + 0.15 + i * 0.07, duration: 0.12, ease: "easeOut" }}
                  />
                ))}
              </mask>
            </defs>

            {/* the thread, running into the first stroke */}
            <motion.path
              d={S.lead}
              stroke="var(--accent)"
              strokeWidth={S.threadWidth}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: LEAD, ease: [0.5, 0, 0.9, 0.6] }}
            />
            {/* the handwriting, revealed by the mask as it is written */}
            <path d={S.outline} fill="var(--accent)" fillRule="evenodd" mask={`url(#${maskId})`} />
            {/* and out the other side */}
            <motion.path
              d={S.tail}
              stroke="var(--accent)"
              strokeWidth={S.threadWidth}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: WRITTEN - 0.05, duration: TAIL, ease: [0.2, 0.5, 0.4, 1] }}
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
