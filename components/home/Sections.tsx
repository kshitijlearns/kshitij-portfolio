"use client";

import Link from "next/link";
import type { Project, SiteContent } from "@/content/types";
import { FadeIn, Lines } from "../Lines";
import { scrollToTarget, useLenis } from "../SmoothScroll";
import { titleFit } from "../titleFit";
import { WorldObjects } from "./WorldObjects";
import { Tangle } from "./Tangle";
import { TalkModal } from "./TalkModal";
import { useCallback, useState } from "react";

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

/** Where each tag sits on the TV stack (top, middle, bottom), as a share of the stack's box. */
const TV_TAGS: React.CSSProperties[] = [
  { top: "1.5%", right: "-4%", rotate: "14deg" },
  { top: "47%", left: "-9%", rotate: "-16deg" },
  { top: "72.5%", right: "-6%", rotate: "11deg" },
];

export function Hero({ hero }: { hero: SiteContent["hero"] }) {
  const lenis = useLenis();
  return (
    <section data-scene="hero" data-weave aria-label="Introduction" className="scene theme-dark px-page relative flex h-[100svh] min-h-[560px] flex-col justify-end gap-[6vh] overflow-hidden pb-7 pt-[18vh] md:pt-[14vh]">
      {/* A stack of old TVs showing Kshitij at work, with hand-lettered tags stuck on. Decorative: the headline says who this is. */}
      <div className="pointer-events-none absolute bottom-[13vh] left-[7vw] hidden aspect-[807/1393] h-[min(57vh,36vw)] [animation:page-in_1.2s_0.6s_backwards] md:block">
        <img src="/hero/tv-stack.webp" alt="" width={807} height={1393} className="size-full object-contain" />
        {hero.tags?.slice(0, 3).map((tag, i) => (
          <span
            key={tag}
            aria-hidden="true"
            className="tv-tag absolute whitespace-nowrap rounded-[3px] border-2 border-accent bg-[#ece2d4] px-[0.8em] py-[0.3em] font-marker text-[clamp(11px,1.8vh,19px)] uppercase leading-none tracking-[0.04em] text-accent shadow-[2px_3px_0_rgba(0,0,0,0.45)]"
            style={{ ...TV_TAGS[i], animationDelay: `${1.4 + i * 0.18}s` }}
          >
            {tag}
          </span>
        ))}
      </div>
      <Lines
        nowrap
        as="h1"
        anchor="headline"
        anchorChar={hero.birdOver}
        highlight={hero.highlight}
        drift={hero.drift}
        afterLoader
        lines={hero.lines}
        className="display relative z-10 self-end text-right text-[7.4vw] uppercase leading-[0.8] tracking-[-0.07em] [font-variation-settings:'wdth'_114] md:text-[5.6vw]"
      />
      <div className="relative z-10 flex items-end justify-between gap-6">
        <p className="max-w-[30rem] font-mono text-[0.8rem] leading-relaxed [animation:page-in_1s_1.2s_backwards] md:text-[0.9rem]">
          {hero.support}
        </p>
        <a
          href="#projects"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget(lenis, "#capabilities");
          }}
          className="kicker hidden shrink-0 items-center gap-3 sm:flex"
        >
          {hero.scrollCue}
          <span data-anchor="cue" className="size-1.5 animate-pulse rounded-full bg-accent" />
        </a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Capabilities — heading + the thread orbit                           */
/* ------------------------------------------------------------------ */

/** First and last item positions, in degrees from the top of the circle. Items between them are spaced evenly in height. */
const ARC_START = 54;
const ARC_END = 152;
const heightAt = (deg: number) => 50 - 50 * Math.cos((deg * Math.PI) / 180);
/** Gap (px) between an item's dot and its text: wider near the top and bottom, where the arc runs flat beside the text. */
const itemGap = (deg: number) => Math.round(24 + 72 * Math.abs(Math.cos((deg * Math.PI) / 180)));
/** Orbit diameter. Item text may use the room between its dot and the screen edge (up to 23rem), never more. */
const ORBIT = "min(44vw, 700px)";
const itemMaxWidth = (deg: number, gap: number) =>
  `min(23rem, calc((100vw - ${ORBIT}) / 2 + ${ORBIT} * ${((1 - Math.sin((deg * Math.PI) / 180)) / 2).toFixed(4)} - ${gap}px - 3rem))`;
/** Share of the capabilities leg drawn when the thread splits (top node) and rejoins (bottom node) — see shapes.ts. */
const SPLIT_AT = 0.35;
const JOIN_AT = 0.85;

export function Capabilities({ capabilities }: { capabilities: SiteContent["capabilities"] }) {
  const [left, right] = capabilities.disciplines;

  const placed = (items: typeof left.items, side: -1 | 1) =>
    items.map((item, i) => {
      // equal vertical steps (not equal angles, which bunch up where the circle curves in)
      const top = heightAt(ARC_START);
      const height = top + ((heightAt(ARC_END) - top) * i) / (items.length - 1);
      const deg = (Math.acos(1 - height / 50) * 180) / Math.PI;
      const rad = (deg * Math.PI) / 180;
      const x = 50 + side * 50 * Math.sin(rad);
      const y = 50 - 50 * Math.cos(rad);
      return { item, x, y, i, deg };
    });

  return (
    <section id="capabilities" aria-labelledby="capabilities-heading" data-scene="capabilities" className="scene theme-dark px-page relative overflow-hidden pb-40 pt-32">
      <Lines
        nowrap
        id="capabilities-heading"
        lines={capabilities.lines}
        accentLast
        drift={capabilities.drift}
        driftOver="self"
        className="display relative z-10 text-[9vw] uppercase leading-[1.02] tracking-[-0.065em] md:text-[6.5vw]"
      />
      <div data-anchor="turn" className="h-24 md:h-40" />

      {/* Orbit (wide screens: below 1200px the items no longer fit around it) */}
      <div data-anchor="orbit" className="relative z-10 mx-auto hidden aspect-square w-[min(44vw,700px)] min-[1200px]:block">
        {/* Nodes where the thread splits (top) and rejoins (bottom) */}
        {(
          [
            ["top-0", SPLIT_AT],
            ["top-full", JOIN_AT],
          ] as const
        ).map(([pos, at]) => (
          <span key={pos} aria-hidden="true" data-reveal-at={at} className={`reveal-pop absolute left-1/2 ${pos} flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent bg-bg`}>
            <span className="size-1.5 rounded-full bg-accent" />
          </span>
        ))}
        {[left, right].map((d, k) => (
          <h3 key={d.title} data-reveal-at={SPLIT_AT} className={`reveal kicker absolute top-[2%] whitespace-nowrap text-[1.05rem] text-fg ${k === 0 ? "right-[calc(100%+3rem)] text-right" : "left-[calc(100%+3rem)]"}`}>
            {d.title}
          </h3>
        ))}
        {[...placed(left.items, -1), ...placed(right.items, 1)].map(({ item, x, y, deg }, n) => {
          const gap = itemGap(deg);
          const isLeft = x < 50;
          return (
            <div
              key={n}
              // appears as its strand of the thread passes it (strands run SPLIT_AT → JOIN_AT over 180°)
              data-reveal-at={SPLIT_AT + ((JOIN_AT - SPLIT_AT) * deg) / 180}
              className="reveal absolute"
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <span className="absolute size-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent bg-bg" />
              <div
                className={`absolute top-0 w-max -translate-y-1/2 ${isLeft ? "text-right" : ""}`}
                style={{ ...(isLeft ? { right: gap } : { left: gap }), maxWidth: itemMaxWidth(deg, gap) }}
              >
                <p className="font-mono text-[1.15rem] leading-tight">{item.title}</p>
                <p className="mt-1.5 text-[0.85rem] leading-snug text-muted [text-wrap:balance]">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Stacked lists (narrower screens) */}
      <div className="relative z-10 grid gap-12 md:grid-cols-2 min-[1200px]:hidden">
        {[left, right].map((d) => (
          <div key={d.title}>
            <h3 className="kicker mb-4 text-[1.05rem] text-fg">{d.title}</h3>
            <ul>
              {d.items.map((it) => (
                <li key={it.title} className="border-t border-line py-4">
                  <p className="font-mono text-lg">{it.title}</p>
                  <p className="mt-1 text-sm text-muted">{it.description}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Project worlds                                                      */
/* ------------------------------------------------------------------ */

export function ProjectWorld({ project, index }: { project: Project; index: number }) {
  const href = `/work/${project.slug}`;
  return (
    <article
      aria-labelledby={`world-${project.slug}`}
      data-scene="world"
      data-variant={index}
      data-weave
      className={`scene theme-${project.theme} relative h-[100svh] min-h-[620px] overflow-hidden`}
      data-cursor="View"
    >
      <WorldObjects kit={project.world} />

      <div className="px-page relative z-30 flex items-start justify-between gap-6 pt-24">
        <p className="kicker bg-bg">
          {project.number} / {project.category}
        </p>
        {project.pitch ? (
          <div className="hidden max-w-[24rem] bg-bg md:block">
            <p className="display text-[1.7rem] uppercase leading-[0.9] tracking-[-0.04em]">{project.pitch.heading}</p>
            <p className="mt-3 text-[0.95rem] leading-snug">{project.pitch.text}</p>
          </div>
        ) : (
          <p className="hidden max-w-[24rem] bg-bg text-[0.95rem] leading-snug md:block">{project.statement}</p>
        )}
      </div>

      <div className="px-page absolute inset-x-0 top-[50%] z-10 -translate-y-1/2">
        {/* With a pitch at the top right, the statement sits just above the title (without moving it). */}
        {project.pitch && (
          <p className="absolute bottom-full z-30 mb-[0.8vw] max-w-[26rem] bg-bg text-[0.95rem] leading-snug lg:[@media(max-height:740px)]:max-w-[48rem] max-md:max-w-[16rem] max-md:text-sm">{project.statement}</p>
        )}
        <h3 id={`world-${project.slug}`}>
          <Link href={href} style={{ "--fit": titleFit(project.title) } as React.CSSProperties} className="display block text-[calc(24vw*var(--fit))] font-[850] uppercase leading-[0.82] tracking-[-0.035em] transition-colors duration-500 hover:text-accent">
            {project.title}
          </Link>
        </h3>
      </div>

      <div className="px-page absolute inset-x-0 bottom-8 z-30 flex items-end justify-between gap-6">
        {project.pitch ? (
          <div className="max-w-[16rem] bg-bg md:hidden">
            <p className="display text-lg uppercase leading-[0.9] tracking-[-0.04em]">{project.pitch.heading}</p>
            <p className="mt-2 text-sm leading-snug">{project.pitch.text}</p>
          </div>
        ) : (
          <p className="max-w-[16rem] bg-bg text-sm leading-snug md:hidden">{project.statement}</p>
        )}
        <Link href={href} className="kicker link-underline group flex items-center gap-3 bg-bg py-2" data-cursor="Open">
          Explore project
          <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
        </Link>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* About                                                               */
/* ------------------------------------------------------------------ */

export function About({ about, name }: { about: SiteContent["about"]; name: string }) {
  return (
    <section id="about" data-scene="talk" aria-labelledby="about-heading" className="scene theme-light px-page relative flex min-h-[100svh] items-center overflow-hidden py-28 max-md:flex-col max-md:justify-center">
      {/* Where the thread draws the two people talking; below the text on phones. */}
      <div data-anchor="talk" className="absolute right-[3%] top-[4%] h-[70%] w-[45%] max-md:order-last max-md:relative max-md:right-auto max-md:top-auto max-md:mt-14 max-md:h-[40vw] max-md:w-full" />
      <div className="relative z-10 w-full md:w-[58%]">
        <Lines nowrap id="about-heading" lines={about.lines} indents={[0, 0.45, 0, 0.45]} drift={about.drift} driftOver="self" className="display text-[12vw] uppercase leading-[0.94] tracking-[-0.055em] md:text-[5.8vw]" />
        <FadeIn delay={0.2}>
          <p data-anchor="copy" className="mt-10 max-w-[38rem] text-lg leading-relaxed text-muted">{about.paragraph}</p>
          <div className="mt-10 border-t border-line pt-8">
            <p className="display text-3xl uppercase tracking-[-0.04em]">{name}</p>
            <p className="mt-2 font-mono text-sm text-muted">{about.tagline}</p>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

export function Contact({ contact }: { contact: SiteContent["contact"] }) {
  const lenis = useLenis();
  const [talking, setTalking] = useState(false);
  const closeTalk = useCallback(() => setTalking(false), []);
  return (
    <section id="contact" data-scene="knot" aria-labelledby="contact-heading" className="scene theme-dark px-page relative flex min-h-[100svh] flex-col justify-between overflow-hidden pb-8 pt-32">
      <Tangle hint={contact.untangleHint} />
      <div className="pointer-events-none relative z-10">
        <Lines nowrap id="contact-heading" lines={contact.lines} indents={[0, 0.3, 0]} className="display text-[10.4vw] uppercase leading-[0.94] tracking-[-0.06em] md:text-[7.3vw]" />
        <FadeIn delay={0.3} className="pointer-events-auto mt-12 inline-block">
          <button type="button" onClick={() => setTalking(true)} aria-haspopup="dialog" className="display link-underline flex items-center gap-4 pb-2 text-3xl uppercase tracking-[-0.04em] md:text-4xl">
            {contact.cta}
            <span aria-hidden="true" className="text-[0.8em]">↗</span>
          </button>
        </FadeIn>
        <TalkModal open={talking} onClose={closeTalk} talk={contact.talk} email={contact.email} />
      </div>
      <div className="relative z-10 mt-20 flex flex-wrap items-end justify-between gap-6">
        <ul className="flex flex-wrap gap-x-8 gap-y-2">
          {contact.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="kicker link-underline [background-size:0%_1px] hover:[background-size:100%_1px]">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0 }))}
          className="kicker flex items-center gap-2"
        >
          Back to top <span aria-hidden="true">↑</span>
        </button>
      </div>
    </section>
  );
}
