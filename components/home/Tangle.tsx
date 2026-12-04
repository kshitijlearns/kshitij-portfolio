"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { useUntangle } from "../thread/HomeThread";

/**
 * Drag area over the drawing at the end of the thread. Dragging sideways morphs the
 * tangled figure into the one with the lit bulb (and back again from there); letting
 * go settles on whichever drawing it's closer to. The drawing itself is the last leg
 * of the single page thread (see HomeThread / shapes.ts).
 */
export function Tangle({ hint }: { hint: string }) {
  const untangle = useUntangle();
  const reduce = useReducedMotion();
  const drag = useRef<{ x: number; t0: number; w: number } | null>(null);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!untangle) return;
    untangle.stop();
    drag.current = { x: e.clientX, t0: untangle.get(), w: e.currentTarget.offsetWidth };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !untangle) return;
    const dx = Math.abs(e.clientX - drag.current.x);
    const toward = drag.current.t0 < 0.5 ? 1 : -1; // from the tangle toward the idea, or back
    untangle.set(Math.min(1, Math.max(0, drag.current.t0 + (toward * dx) / (drag.current.w * 0.8))));
  };
  const onUp = () => {
    if (!drag.current || !untangle) return;
    drag.current = null;
    const settle = untangle.get() >= 0.5 ? 1 : 0;
    animate(untangle, settle, reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 14 });
  };

  return (
    <>
      <div
        role="presentation"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        data-cursor="Pull"
        className="absolute right-[4%] top-[16%] z-[16] h-[62%] w-[40%] cursor-grab touch-pan-y active:cursor-grabbing max-md:w-[80%]"
      />
      <p className="kicker absolute bottom-24 right-[var(--gutter)] z-10 hidden items-center gap-3 text-muted md:flex">
        <span aria-hidden="true">←</span>
        {hint}
        <span aria-hidden="true">→</span>
      </p>
    </>
  );
}
