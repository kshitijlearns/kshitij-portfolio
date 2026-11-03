"use client";

import { useEffect, useState } from "react";
import { scrollToTarget, useLenis } from "../SmoothScroll";

export type StudySection = { id: string; label: string };

/** Sticky "In this study" index that highlights the section currently in view. */
export function StudyNav({ sections }: { sections: StudySection[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const lenis = useLenis();

  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      // A thin band ~35% down the viewport decides which section is "current".
      { rootMargin: "-35% 0px -60% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label="In this study" className="sticky top-28">
      <p className="label mb-6 text-muted">In this study</p>
      <ol className="space-y-1 border-l border-line">
        {sections.map((s, i) => {
          const isActive = s.id === active;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(lenis, `#${s.id}`);
                  history.replaceState(null, "", `#${s.id}`);
                }}
                aria-current={isActive ? "location" : undefined}
                className={`label -ml-px flex gap-3 border-l py-1.5 pl-4 transition-colors duration-300 ${
                  isActive ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg"
                }`}
              >
                <span className={isActive ? "text-accent" : ""}>{String(i + 1).padStart(2, "0")}</span>
                {s.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
