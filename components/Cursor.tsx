"use client";

import { useEffect, useRef } from "react";

/**
 * Accent ring that trails the pointer. Grows over links; elements with
 * `data-cursor="Label"` show that label inside the ring. Fine pointers only.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches) return;
    const el = ref.current!;
    document.documentElement.classList.add("has-cursor");

    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const loop = () => {
      const k = reduce.matches ? 1 : 0.2;
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.dataset.hidden = "false";
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button");
      const label = target?.dataset.cursor ?? "";
      el.dataset.state = label ? "label" : target ? "link" : "idle";
      el.firstElementChild!.textContent = label;
    };
    const onLeave = () => (el.dataset.hidden = "true");
    // Inside an iframe (the video player) the page gets no pointer events: leave it to the normal cursor.
    const onOver = (e: PointerEvent) => {
      if ((e.target as HTMLElement).tagName === "IFRAME") onLeave();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerover", onOver);
    document.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-hidden="true"
      data-state="idle"
      className="pointer-events-none fixed left-0 top-0 z-[95] hidden [@media(hover:hover)_and_(pointer:fine)]:block data-[hidden=true]:opacity-0"
    >
      <span className="kicker -translate-x-1/2 -translate-y-1/2 flex size-7 items-center justify-center rounded-full border border-accent text-[0] text-paper transition-[width,height,background-color,font-size] duration-300 ease-out [[data-state=label]_&]:size-24 [[data-state=label]_&]:bg-accent [[data-state=label]_&]:text-[0.7rem] [[data-state=link]_&]:size-12" />
    </div>
  );
}
