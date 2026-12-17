"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import type { WorldKit } from "@/content/types";

/* ------------------------------------------------------------------ */
/* Primitives — line-art placeholder UI. Replace with your own visuals. */
/* ------------------------------------------------------------------ */

const Lines = ({ n = 3, widths = [100, 82, 64, 90, 70] }: { n?: number; widths?: number[] }) => (
  <div className="space-y-2">
    {Array.from({ length: n }, (_, i) => (
      <div key={i} className="h-[3px] rounded-full bg-current opacity-25" style={{ width: `${widths[i % widths.length]}%` }} />
    ))}
  </div>
);

const Sheet = ({ title, no = "01", children, className = "" }: { title: string; no?: string; children?: React.ReactNode; className?: string }) => (
  <div className={`h-full border border-current bg-bg p-[1.1em] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)] ${className}`}>
    <div className="mb-[1em] flex items-center justify-between border-b border-current/40 pb-[0.6em]">
      <span className="kicker text-[0.9em]">{title}</span>
      <span className="kicker text-[0.75em] opacity-60">Nº {no}</span>
    </div>
    {children}
  </div>
);

/** A short paragraph inside a sheet. */
const Copy = ({ children }: { children: React.ReactNode }) => <p className="text-[1.2em] leading-snug">{children}</p>;

const Rows = ({ rows }: { rows: [string, string][] }) => (
  <dl className="kicker text-[0.8em]">
    {rows.map(([a, b]) => (
      <div key={a} className="flex justify-between border-b border-current/25 py-[0.55em]">
        <dt className="opacity-60">{a}</dt>
        <dd>{b}</dd>
      </div>
    ))}
  </dl>
);

const Wave = () => (
  <div className="flex h-[4em] items-center gap-[3px]">
    {Array.from({ length: 34 }, (_, i) => (
      <span
        key={i}
        className="wave-bar w-[3px] rounded-full bg-current"
        style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 7) * 0.12}s` }}
      />
    ))}
  </div>
);

const Bars = () => (
  <div className="flex h-[6em] items-end gap-[6%] border-b border-current/40">
    {[40, 65, 50, 85, 60, 95, 72].map((h, i) => (
      <span key={i} className={`flex-1 ${i === 5 ? "bg-accent" : "bg-current opacity-30"}`} style={{ height: `${h}%` }} />
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/* Objects                                                             */
/* ------------------------------------------------------------------ */

type Obj = {
  /** Position/size in % of the scene; width also accepts any CSS length. */
  x: number;
  y: number;
  w: string;
  rotate?: number;
  /** Parallax strength: positive drifts up faster than the page, negative lags. */
  speed: number;
  /** Render above the giant title. */
  front?: boolean;
  /** Hide on small screens to keep phones uncluttered. */
  desktopOnly?: boolean;
  el: React.ReactNode;
};

const KITS: Record<WorldKit, Obj[]> = {
  blueprint: [
    {
      x: 6, y: 8, w: "40vw", speed: 0.6,
      el: (
        <div className="relative aspect-[16/9] border-2 border-current">
          <div className="absolute inset-y-0 left-[38%] border-l border-current" />
          <div className="absolute inset-x-0 top-[55%] border-t border-current" />
          <div className="absolute left-[62%] top-0 h-[55%] border-l border-current" />
          <div className="absolute left-[6%] top-[12%] h-[28%] w-[24%] border border-current/60" />
          <div className="absolute left-[44%] top-[14%] size-[12%] rounded-full border border-current/60" />
          <span className="kicker absolute bottom-2 left-3 text-[0.7rem]">Lorem 01</span>
          <span className="kicker absolute bottom-2 right-3 text-[0.7rem]">2 ips / 1 dol</span>
        </div>
      ),
    },
    // Curo: who it's for, one box each, left to right.
    {
      x: 4, y: 72, w: "22vw", rotate: 4, speed: -0.4, desktopOnly: true,
      el: <Sheet title="Brands" no="01"><Copy>Brands use it to reach the right audience for their product by finding the creators whose followers actually fit.</Copy></Sheet>,
    },
    {
      x: 32, y: 75, w: "22vw", rotate: -2, speed: 0.6, front: true, desktopOnly: true,
      el: <Sheet title="Creators" no="02"><Copy>Creators use it to find brand collaborations that match their style and audience.</Copy></Sheet>,
    },
    {
      x: 60, y: 69, w: "26vw", rotate: -3, speed: 1.4, front: true, desktopOnly: true,
      el: <Sheet title="Agencies" no="03"><Copy>Agencies use it to run the whole campaign, from picking creators to tracking posts and results, without juggling chats and spreadsheets.</Copy></Sheet>,
    },
  ],
  assistant: [
    {
      x: 8, y: 14, w: "80vw", speed: 0.3, desktopOnly: true,
      el: (
        <div className="aspect-[2.3/1] opacity-50">
          <div className="absolute inset-0 rounded-[50%] border border-dashed border-current" />
          <div className="absolute inset-[14%] rounded-[50%] border border-dashed border-current" />
        </div>
      ),
    },
    { x: 4, y: 52, w: "14vw", rotate: -4, speed: 1, el: <Sheet title="Lorem"><p className="kicker mb-2 text-[0.75em]">Re: ipsum dolor</p><Lines n={3} /></Sheet> },
    { x: 18, y: 76, w: "13vw", rotate: 3, speed: 1.3, desktopOnly: true, el: <Sheet title="Dolor"><Lines n={2} /></Sheet> },
    {
      x: 42, y: 48, w: "42vw", speed: 1.6, front: true,
      el: (
        <div className="theme-light border border-ink p-[1.4em] text-[clamp(0.6rem,0.9vw,1rem)]">
          <div className="mb-[1em] flex justify-between border-b border-current pb-[0.6em]">
            <span className="display text-[1.4em]">LOREM</span>
            <span className="kicker text-[0.8em] opacity-60">One ipsum. Every dolor.</span>
          </div>
          {[
            ["Lorem ipsum dolor sit amet, consectetur adipiscing elit.", ""],
            ["Working across ipsum tools…", "Lorem · Ipsum · Dolor"],
            ["Response drafted", "Ready for review"],
          ].map(([a, b], i) => (
            <div key={i} className="flex items-start gap-[1em] border-b border-current/25 py-[0.9em]">
              <span className="mt-[0.2em] size-[1.8em] shrink-0 rounded-full border border-current" />
              <div>
                <p className="font-mono text-[1.15em] leading-snug">{a}</p>
                {b && <p className="kicker mt-1 text-[0.75em] opacity-60">{b}{i === 1 && <span className="blink">_</span>}</p>}
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ],
  receipts: [
    { x: 6, y: 10, w: "34vw", speed: 0.5, el: <div className="aspect-square rounded-full border-2 border-current"><div className="m-[14%] aspect-square rounded-full border border-current/60" /></div> },
    {
      x: 52, y: 14, w: "30vw", speed: 1.2, front: true,
      el: (
        <div className="theme-dark flex items-center justify-between gap-4 px-5 py-4 text-[clamp(0.6rem,0.85vw,0.9rem)]">
          <span className="kicker">Lorem wallet</span>
          <span className="display text-[1.6em]">₹50,000</span>
          <span className="kicker rounded-full bg-paper px-3 py-1 text-ink">Paid</span>
        </div>
      ),
    },
    { x: 66, y: 62, w: "17vw", rotate: 5, speed: 1.5, front: true, el: <Sheet title="Ticket" className="border-dashed"><Rows rows={[["Lorem", "×2"], ["Ipsum", "×1"], ["Total", "₹240"]]} /></Sheet> },
    { x: 8, y: 70, w: "22vw", rotate: -3, speed: -0.3, desktopOnly: true, el: <Sheet title="Overview / Today"><div className="display flex gap-6 text-[2.4em]"><span>51</span><span className="text-accent">12</span><span>3</span></div></Sheet> },
  ],
  documents: [
    { x: 4, y: 52, w: "22vw", rotate: -8, speed: 0.6, el: <Sheet title="Lorem"><p className="display mb-3 text-[1.8em]">IPSUM</p><Lines n={5} /></Sheet> },
    { x: 20, y: 56, w: "22vw", rotate: -3, speed: 0.9, el: <Sheet title="Dolor & Co."><p className="display mb-3 text-[1.8em]">IPSUM</p><Lines n={5} /></Sheet> },
    {
      x: 36, y: 58, w: "22vw", rotate: 2, speed: 1.2, front: true,
      el: (
        <Sheet title="Sit amet" className="relative overflow-hidden">
          <p className="display mb-3 text-[1.8em]">IPSUM</p>
          <Rows rows={[["Lorem Nº", "INV-1042"], ["Dolor", "1,280.00"]]} />
          <div className="absolute inset-x-0 top-0 h-px bg-accent shadow-[0_0_12px_var(--accent)] [animation:scan_2.8s_ease-in-out_infinite]" />
        </Sheet>
      ),
    },
    { x: 68, y: 10, w: "24vw", speed: 0.4, desktopOnly: true, el: <div className="border border-current/40 p-4 opacity-60"><span className="kicker">Lorem</span><Lines n={4} /><p className="kicker mt-4 blink text-[0.7rem]">Scanning…</p></div> },
  ],
  cards: [
    { x: 6, y: 12, w: "28vw", rotate: -2, speed: 0.7, el: <Sheet title="Lorem ipsum"><Wave /><Lines n={2} /></Sheet> },
    { x: 40, y: 66, w: "24vw", speed: 1.3, front: true, el: <Sheet title="Dolor sit"><Rows rows={[["01", "Lorem"], ["02", "Ipsum"], ["03", "Dolor"]]} /></Sheet> },
    { x: 70, y: 14, w: "20vw", rotate: 3, speed: 1, el: <Sheet title="Amet"><Lines n={6} /></Sheet> },
    { x: 74, y: 66, w: "16vw", rotate: -4, speed: -0.3, desktopOnly: true, el: <Sheet title="Sed"><Lines n={3} /></Sheet> },
  ],
  dashboard: [
    { x: 8, y: 10, w: "20vw", rotate: -3, speed: 0.8, el: <Sheet title="Lorem"><div className="flex items-center gap-3"><span className="size-10 rounded-full border border-current" /><Lines n={2} /></div></Sheet> },
    { x: 36, y: 8, w: "18vw", rotate: 4, speed: 1.1, el: <Sheet title="Ipsum"><Rows rows={[["Dolor", "FY 25"], ["Sit", "₹2.4L"]]} /></Sheet> },
    { x: 66, y: 12, w: "26vw", speed: 0.5, desktopOnly: true, el: <Sheet title="Assessment"><div className="display flex justify-between text-[2em]"><span>₹1.4CR</span><span className="text-accent">₹82L</span></div></Sheet> },
    { x: 10, y: 70, w: "34vw", speed: 1.5, front: true, el: <Sheet title="Lorem statement"><Bars /></Sheet> },
    { x: 60, y: 68, w: "22vw", rotate: 3, speed: 1.2, front: true, el: <Sheet title="ITR"><Lines n={4} /></Sheet> },
  ],
};

function Floating({ obj, progress }: { obj: Obj; progress: MotionValue<number> }) {
  const y = useTransform(progress, [0, 1], [obj.speed * 140, obj.speed * -140]);
  return (
    <motion.div
      className={`absolute text-[clamp(0.55rem,0.8vw,0.85rem)] ${obj.front ? "z-20" : "z-0"} ${obj.desktopOnly ? "hidden md:block" : ""}`}
      style={{ left: `${obj.x}%`, top: `${obj.y}%`, width: obj.w, minWidth: "9rem", rotate: obj.rotate ?? 0, y }}
    >
      {obj.el}
    </motion.div>
  );
}

/** The floating, parallaxing objects of one project world. */
export function WorldObjects({ kit }: { kit: WorldKit }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {KITS[kit].map((obj, i) => (
        <Floating key={i} obj={obj} progress={scrollYProgress} />
      ))}
    </div>
  );
}
