"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { SiteContent } from "@/content/types";
import { useLenis } from "../SmoothScroll";

type Talk = SiteContent["contact"]["talk"];

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * "Let's talk" dialog opened from the contact section: a big two-line title on the left,
 * a short form on the right. There's no backend, so sending opens the visitor's mail app
 * with the message filled in, addressed to `email`.
 */
export function TalkModal({ open, onClose, talk, email }: { open: boolean; onClose: () => void; talk: Talk; email: string }) {
  const lenis = useLenis();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // While open: freeze the page scroll, close on Escape, keep Tab inside, and give focus back after.
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => first.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>("input, textarea, button");
      const a = items[0], z = items[items.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = overflow;
      lenis?.start();
      back?.focus?.();
    };
  }, [open, lenis, onClose]);

  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const from = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const subject = `${talk.subject}${name ? ` — ${name}` : ""}`;
    const body = `${message}\n\n${name}${from ? `\n${from}` : ""}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    onClose();
  };

  if (!mounted) return null;
  // Desktop sizes follow the screen width (a box about two thirds of it wide), so the dialog keeps its proportions.
  const field = "w-full border-b border-line bg-transparent pb-4 pt-3 text-xl text-fg outline-none transition-colors placeholder:text-muted focus:border-fg md:pb-[1.1vw] md:pt-[0.9vw] md:text-[max(1.05rem,1.15vw)]";
  const label = "kicker md:text-[max(0.68rem,0.73vw)]";
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease }}
        >
          <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-black/55" />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-lenis-prevent
            className="theme-dark relative grid max-h-full w-full gap-10 overflow-y-auto border border-line bg-bg p-7 text-fg md:w-[67vw] md:max-w-[86rem] md:grid-cols-[1fr_1.1fr] md:gap-[3vw] md:p-[2.7vw]"
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.5, ease }}
          >
            <button type="button" onClick={onClose} aria-label={talk.close} className="absolute right-5 top-5 grid size-11 place-items-center md:right-[2vw] md:top-[2vw]">
              <svg viewBox="0 0 24 24" className="size-7 md:size-[max(1.4rem,1.6vw)]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M4 4l16 16M20 4L4 20" />
              </svg>
            </button>

            <div className="flex flex-col justify-between gap-10 pr-12 md:pr-0">
              <h2 id={titleId} className="display text-[18vw] uppercase leading-[0.86] md:text-[7.3vw]">
                {talk.title[0]}
                <span className="block text-accent">{talk.title[1]}</span>
              </h2>
              <p className="text-xl leading-snug tracking-[-0.02em] md:text-[max(1.1rem,1.25vw)]">
                {talk.subtitle.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </p>
            </div>

            <form onSubmit={send} className="flex flex-col gap-10 md:gap-[3vw] md:pt-[2.6vw]">
              <div className="grid gap-10 sm:grid-cols-2 sm:gap-8 md:gap-[2vw]">
                <label className="block">
                  <span className={label}>{talk.nameLabel}</span>
                  <input ref={first} name="name" required autoComplete="name" placeholder={talk.namePlaceholder} className={field} />
                </label>
                <label className="block">
                  <span className={label}>{talk.emailLabel}</span>
                  <input name="email" type="email" required autoComplete="email" placeholder={talk.emailPlaceholder} className={field} />
                </label>
              </div>
              <label className="block">
                <span className={label}>{talk.messageLabel}</span>
                <textarea name="message" required rows={4} placeholder={talk.messagePlaceholder} className={`${field} resize-none`} />
              </label>
              <button type="submit" className="display link-underline flex items-center gap-3 self-end pb-2 text-3xl uppercase tracking-[-0.04em] md:text-[max(1.6rem,1.8vw)]">
                {talk.send}
                <span aria-hidden="true" className="text-[0.8em]">↗</span>
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
