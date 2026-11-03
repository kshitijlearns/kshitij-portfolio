"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { Project } from "@/content/types";
import { TextDiagram } from "./TextDiagram";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Numbered list of case studies. Hovering (or focusing) a row expands it to
 * reveal the project's animated text diagram. On touch screens the diagram is always shown.
 */
export function ProjectList({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<string | null>(null);

  return (
    <ol className="border-t border-line" onMouseLeave={() => setActive(null)}>
      {projects.map((p) => {
        const isActive = active === p.slug;
        return (
          <li key={p.slug} className="border-b border-line">
            <Link
              href={`/work/${p.slug}`}
              onMouseEnter={() => setActive(p.slug)}
              onFocus={() => setActive(p.slug)}
              onBlur={() => setActive(null)}
              className="group block py-8 outline-offset-[-2px] md:py-10"
            >
              <div className="grid grid-cols-[auto_1fr_auto] items-baseline gap-x-6 gap-y-3 md:grid-cols-[4rem_1.2fr_1fr_auto]">
                <span className="label text-accent">{p.number}</span>
                <div>
                  <h3 className="font-display text-[clamp(2rem,5vw,4.25rem)] leading-[0.95] text-fg transition-transform duration-500 group-hover:translate-x-2">
                    {p.title}
                  </h3>
                  <p className="label mt-3 text-muted">
                    {p.category} · {p.year}
                  </p>
                </div>
                <p className="col-span-3 col-start-1 max-w-md text-muted md:col-span-1 md:col-start-auto">
                  {p.summary}
                </p>
                <span
                  aria-hidden="true"
                  className="row-start-1 col-start-3 flex size-12 items-center justify-center rounded-full border border-line text-fg transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-fg md:col-start-4"
                >
                  ↗
                </span>
              </div>

              {/* Touch / small screens: always visible */}
              <div aria-hidden="true" className="mt-6 md:hidden">
                <TextDiagram nodes={p.diagram} />
              </div>

              {/* Pointer screens: revealed on hover / focus */}
              <AnimatePresence initial={false}>
                {isActive && (
                  <motion.div
                    className="hidden overflow-hidden md:block"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease }}
                  >
                    <div aria-hidden="true" className="pt-8 md:pl-[calc(4rem+1.5rem)]">
                      <TextDiagram nodes={p.diagram} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
