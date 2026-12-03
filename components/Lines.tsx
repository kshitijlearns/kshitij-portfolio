"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { onLoaderDone } from "./thread/loaded";

type Props = {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  /** Left indent per line in em, for the staggered editorial look. */
  indents?: number[];
  /** Colour the last line with the accent. */
  accentLast?: boolean;
  /** Wait for the intro loader instead of scrolling into view (use for the hero). */
  afterLoader?: boolean;
  /** Keep each line on one line (display headings set line by line). */
  nowrap?: boolean;
  /** Marks the heading as a thread anchor (see components/thread/shapes.ts). */
  anchor?: string;
  /** Also anchor `<anchor>Char` to the first occurrence of this text inside the heading. */
  anchorChar?: string;
  /** Phrases to set in the accent colour (case-insensitive). */
  highlight?: string[];
  /** Per line: how far (vw) it slides sideways over the first screen of scrolling. + is right, − is left. */
  drift?: number[];
  /** "page" (default): drift over the first screen of the page. "self": drift while the heading itself crosses the screen. */
  driftOver?: "page" | "self";
};

const ease = [0.22, 1, 0.36, 1] as const;

/** One line of a heading; with `drift`, it slides sideways as the page scrolls. */
function Row({ drift, over = "page", className, style, children }: { drift: number; over?: "page" | "self"; className: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { scrollY } = useScroll();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const reduce = useReducedMotion();
  const [vh, setVh] = useState(900);
  useEffect(() => setVh(window.innerHeight), []);
  const pageX = useTransform(scrollY, [0, vh], ["0vw", `${drift}vw`]);
  // centred on the heading being mid-screen, so the lines line up there and never run past the page edge
  const selfX = useTransform(scrollYProgress, [0, 1], [`${-drift / 2}vw`, `${drift / 2}vw`]);
  return (
    <motion.span ref={ref} className={className} style={{ ...style, x: drift && !reduce ? (over === "self" ? selfX : pageX) : undefined }}>
      {children}
    </motion.span>
  );
}

/** Wrap any of `phrases` found in `line` in an accent-coloured span. */
function accented(line: string, phrases?: string[]) {
  const list = phrases?.filter(Boolean);
  if (!list?.length) return line;
  const esc = list.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return line.split(new RegExp(`(${esc.join("|")})`, "i")).map((part, i) =>
    i % 2 ? (
      <span key={i} className="text-accent">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** A heading whose lines slide up out of a mask, one after another. */
export function Lines({ lines, as = "h2", id, className = "", indents, accentLast, afterLoader, nowrap, anchor, anchorChar, highlight, drift, driftOver }: Props) {
  const Tag = motion[as];
  const [ready, setReady] = useState(!afterLoader);
  useEffect(() => {
    if (afterLoader) return onLoaderDone(() => setReady(true));
  }, [afterLoader]);

  return (
    <Tag
      id={id}
      data-anchor={anchor}
      data-anchor-char={anchorChar}
      className={className}
      initial="hidden"
      {...(afterLoader ? { animate: ready ? "show" : "hidden" } : { whileInView: "show" })}
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
      transition={{ staggerChildren: 0.09 }}
    >
      {lines.map((line, i) => (
        <Row key={i} drift={drift?.[i] ?? 0} over={driftOver} className={`block overflow-hidden pb-[0.06em] ${nowrap ? "whitespace-nowrap" : ""}`} style={{ paddingLeft: indents?.[i] ? `${indents[i]}em` : undefined }}>
          <motion.span
            className={`block ${accentLast && i === lines.length - 1 ? "text-accent" : ""}`}
            variants={{ hidden: { y: "105%" }, show: { y: "0%" } }}
            transition={{ duration: 1, ease }}
          >
            {accented(line, highlight)}
          </motion.span>
        </Row>
      ))}
    </Tag>
  );
}

/** Simple fade-up for supporting copy. */
export function FadeIn({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, delay, ease }}
    >
      {children}
    </motion.div>
  );
}
