"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { scrollToTarget, useLenis } from "./SmoothScroll";

const NAV = [
  { label: "Capabilities", id: "capabilities" },
  { label: "Projects", id: "projects" },
  { label: "About", id: "about" },
  { label: "Contact", id: "contact" },
];

const ease = [0.76, 0, 0.24, 1] as const;

/**
 * Fixed header with `mix-blend-mode: difference`, so it stays legible over both
 * dark and light sections. Inline nav on desktop, full-screen menu on mobile.
 */
export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !panelRef.current) return;
      const els = [buttonRef.current, ...panelRef.current.querySelectorAll<HTMLElement>("a")].filter(Boolean) as HTMLElement[];
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
  }, [open, lenis, close]);

  useEffect(() => setOpen(false), [pathname]);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    close(false);
    if (pathname === "/") requestAnimationFrame(() => scrollToTarget(lenis, `#${id}`));
    else router.push(`/#${id}`);
  };

  return (
    <>
      <header className="px-page pointer-events-none fixed inset-x-0 top-0 z-50 flex h-20 items-center justify-between text-paper mix-blend-difference">
        <Link href="/" aria-label={`${site.name} — home`} data-thread-start className="display pointer-events-auto text-2xl tracking-[-0.04em]">
          {site.initials}
        </Link>
        <nav aria-label="Primary" className="pointer-events-auto hidden md:block">
          <ul className="flex gap-10">
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`/#${n.id}`} onClick={(e) => go(e, n.id)} className="kicker link-underline py-1 [background-size:0%_1px] hover:[background-size:100%_1px]">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          ref={buttonRef}
          type="button"
          onClick={() => (open ? close() : setOpen(true))}
          aria-expanded={open}
          aria-controls="site-menu"
          className="kicker pointer-events-auto md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="theme-dark px-page fixed inset-0 z-40 flex flex-col justify-end pb-10 md:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease }}
          >
            <ol>
              {NAV.map((n, i) => (
                <motion.li
                  key={n.id}
                  className="border-t border-line"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  <a href={`/#${n.id}`} onClick={(e) => go(e, n.id)} className="display flex items-baseline gap-4 py-3 text-[15vw] uppercase">
                    <span className="kicker text-accent">{String(i + 1).padStart(2, "0")}</span>
                    {n.label}
                  </a>
                </motion.li>
              ))}
            </ol>
            <a href={`mailto:${site.contact.email}`} className="kicker mt-8 text-muted">
              {site.contact.email}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
