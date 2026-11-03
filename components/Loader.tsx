"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { markLoaderDone } from "./thread/loaded";

/**
 * Intro: a thread draws across the screen and writes your name as a signature,
 * then the curtain lifts. Shown once per browser session; skipped for reduced motion.
 */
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
    const t = setTimeout(() => setShow(false), 2900);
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
          <svg viewBox="0 0 1000 300" className="w-full max-w-[1400px]" fill="none">
            {/* lead-in and tail of the thread */}
            <motion.path
              d="M-40 170 C 120 168, 210 175, 300 172"
              stroke="var(--accent)"
              strokeWidth="1.6"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, ease: "easeIn" }}
            />
            <motion.text
              x="500"
              y="185"
              textAnchor="middle"
              className="font-script"
              fontSize="150"
              stroke="var(--accent)"
              strokeWidth="1.2"
              fill="transparent"
              strokeDasharray="900"
              initial={{ strokeDashoffset: 900, fill: "rgba(255,59,18,0)" }}
              animate={{ strokeDashoffset: 0, fill: "rgba(255,59,18,0)" }}
              transition={{ duration: 1.7, delay: 0.4, ease: [0.45, 0, 0.55, 1] }}
            >
              {site.name}
            </motion.text>
            <motion.path
              d="M700 172 C 820 168, 900 160, 1040 150"
              stroke="var(--accent)"
              strokeWidth="1.6"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, delay: 2, ease: "easeOut" }}
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
