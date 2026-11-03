"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { useUntangle } from "../thread/HomeThread";

/**
 * Drag area over the knot at the end of the thread. Dragging sideways pulls
 * the knot straight; letting go springs it back. The knot itself is the last
 * leg of the single page thread (see HomeThread / shapes.ts).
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
    untangle.set(Math.min(1, drag.current.t0 + dx / (drag.current.w * 0.8)));
  };
  const onUp = () => {
    if (!drag.current || !untangle) return;
    drag.current = null;
    animate(untangle, 0, reduce ? { duration: 0 } : { type: "spring", stiffness: 60, damping: 9 });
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
