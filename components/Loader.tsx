"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { SIGNATURE_MARKS, SIGNATURE_STROKE, SIGNATURE_VIEWBOX } from "./thread/signature";
import { markLoaderDone } from "./thread/loaded";

/**
 * Intro: a thread draws across the screen and writes your name as a signature,
 * then the curtain lifts. Shown once per browser session; skipped for reduced motion.
 */
/** Seconds the main stroke takes to draw. */
const DRAW = 2.4;

export function Loader() {
  const [show, setShow] = useState(true);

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
    const t = setTimeout(() => setShow(false), (DRAW + 0.8) * 1000);
    return () => clearTimeout(t);
  }, []);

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
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <svg viewBox={SIGNATURE_VIEWBOX} className="w-full max-w-[1400px] overflow-visible" fill="none">
            {/* One continuous stroke: the thread runs in, writes the name, and runs out. */}
            <motion.path
              d={SIGNATURE_STROKE}
              stroke="var(--accent)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: DRAW, ease: [0.37, 0, 0.3, 1] }}
            />
            {/* Dots and the t-cross land last, the way a signature is finished. */}
            {SIGNATURE_MARKS.map((d, i) => (
              <motion.path
                key={d}
                d={d}
                stroke="var(--accent)"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.16, delay: DRAW - 0.35 + i * 0.09, ease: "easeOut" }}
              />
            ))}
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
