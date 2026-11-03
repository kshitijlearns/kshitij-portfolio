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

const ease = [0.22, 1, 0.36, 1] as const;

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

  // Lock scroll, trap focus and listen for Escape while the menu is open.
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusable = [
        buttonRef.current,
        ...panelRef.current.querySelectorAll<HTMLElement>("a, button"),
      ].filter(Boolean) as HTMLElement[];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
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

  // Close when the route changes.
  useEffect(() => setOpen(false), [pathname]);

  const onNavClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    close(false);
    if (pathname === "/") {
      // Wait a frame so the scroll lock is released first.
      requestAnimationFrame(() => scrollToTarget(lenis, `#${id}`));
    } else {
      router.push(`/#${id}`);
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-bg via-bg/70 to-transparent transition-opacity ${
          open ? "opacity-0" : ""
        }`}
      />
      <div className="container-page relative flex h-20 items-center justify-between">
        <Link
          href="/"
          className="font-display text-3xl leading-none text-fg transition-colors hover:text-accent"
          aria-label={`${site.name} — home`}
        >
          {site.initials}
          <span className="text-accent">.</span>
        </Link>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => (open ? close() : setOpen(true))}
          aria-expanded={open}
          aria-controls="site-menu"
          className="label group relative z-10 flex items-center gap-3 rounded-full border border-line bg-bg/60 px-4 py-2.5 text-fg backdrop-blur-md transition-colors hover:border-accent"
        >
          <span>{open ? "Close" : "Menu"}</span>
          <span aria-hidden="true" className="relative block h-2.5 w-4">
            <span
              className={`absolute left-0 h-px w-full bg-current transition-transform duration-300 ${
                open ? "top-1/2 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 h-px w-full bg-current transition-transform duration-300 ${
                open ? "top-1/2 -rotate-45" : "bottom-0"
              }`}
            />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 -z-10 flex flex-col bg-surface"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease }}
          >
            <nav aria-label="Primary" className="container-page flex flex-1 flex-col justify-center pt-20">
              <ol className="border-t border-line">
                {NAV.map((item, i) => (
                  <motion.li
                    key={item.id}
                    className="border-b border-line"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.15 + i * 0.06, ease }}
                  >
                    <a
                      href={`/#${item.id}`}
                      onClick={(e) => onNavClick(e, item.id)}
                      className="group flex items-baseline gap-6 py-4 font-display text-[clamp(2.75rem,8vw,7rem)] leading-none text-fg transition-colors hover:text-accent focus-visible:text-accent"
                    >
                      <span className="label text-muted">{String(i + 1).padStart(2, "0")}</span>
                      <span className="transition-transform duration-500 group-hover:translate-x-3">
                        {item.label}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ol>
            </nav>

            <motion.div
              className="container-page flex flex-wrap items-end justify-between gap-6 pb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45, duration: 0.6 }}
            >
              <a href={`mailto:${site.contact.email}`} className="label text-fg hover:text-accent">
                {site.contact.email}
              </a>
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {site.contact.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer" className="label text-muted hover:text-accent">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
