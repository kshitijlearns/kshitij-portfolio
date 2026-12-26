import type { MapNode, Note } from "@/content/types";
import { FadeIn, Lines } from "../Lines";

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/* Product map                                                         */
/* ------------------------------------------------------------------ */

function NodeBox({ node }: { node: MapNode }) {
  const lines = (n: number) => (
    <div className="mt-4 space-y-2">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="h-px bg-current opacity-40" style={{ width: `${[100, 80, 92, 64][i % 4]}%` }} />
      ))}
    </div>
  );

  if (node.kind === "source")
    return (
      <div className="relative">
        <div className="absolute inset-0 translate-x-2 -translate-y-2 border border-current opacity-50" />
        <div className="absolute inset-0 translate-x-1 -translate-y-1 border border-current opacity-70" />
        <div className="relative border border-current bg-bg p-4">
          <p className="kicker text-[0.62rem]">{node.title}</p>
          <div className="mt-4 flex h-10 items-center gap-[3px]">
            {Array.from({ length: 22 }, (_, i) => (
              <span key={i} className="wave-bar w-[3px] bg-current" style={{ height: `${25 + ((i * 41) % 75)}%`, animationDelay: `${(i % 6) * 0.1}s` }} />
            ))}
          </div>
          {lines(2)}
        </div>
      </div>
    );

  if (node.kind === "list")
    return (
      <div className="border border-current bg-bg">
        <p className="kicker border-b border-current p-3 text-[0.62rem]">{node.title}</p>
        {(node.rows ?? []).map((r, i) => (
          <p key={r} className="kicker flex gap-6 border-b border-current/40 px-3 py-2.5 text-[0.62rem]">
            <span className="opacity-60">{pad(i + 1)}</span>
            {r}
          </p>
        ))}
        <p className="kicker p-3 text-[0.58rem] opacity-60">{node.footer ?? "Lorem review"}</p>
      </div>
    );

  return (
    <div className="relative border border-current bg-bg p-4 [clip-path:polygon(0_0,calc(100%-22px)_0,100%_22px,100%_100%,0_100%)]">
      <span className="absolute right-0 top-0 size-[22px] border-b border-l border-current" />
      <p className="kicker text-[0.62rem]">{node.title}</p>
      {lines(4)}
      {lines(2)}
    </div>
  );
}

/** Data-driven diagram: boxes joined by arrows. Stacks vertically on phones. */
export function ProductMap({ nodes, small }: { nodes: MapNode[]; small?: boolean }) {
  return (
    <FadeIn>
      <figure className={`mx-auto ${small ? "max-w-[900px]" : "max-w-[1200px]"}`}>
        <div className="flex flex-col items-stretch gap-6 md:flex-row md:items-center md:gap-0">
          {nodes.map((n, i) => (
            <div key={i} className="contents">
              <div className="md:w-[22%] md:shrink-0">
                <NodeBox node={n} />
              </div>
              {i < nodes.length - 1 && (
                <div aria-hidden="true" className="flex items-center justify-center md:flex-1 md:px-3">
                  <span className="hidden h-px flex-1 bg-current opacity-60 md:block" />
                  <span className="kicker opacity-70 max-md:rotate-90">▸</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </figure>
    </FadeIn>
  );
}

/* ------------------------------------------------------------------ */
/* Chapters                                                            */
/* ------------------------------------------------------------------ */

export function Chapter({
  id,
  number,
  label,
  theme,
  children,
}: {
  id?: string;
  number: number;
  label: string;
  theme: "light" | "dark";
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-label={label} className={`theme-${theme} px-page py-24 md:py-36`}>
      <p className="kicker mb-10 text-muted">
        {pad(number)} / {label}
      </p>
      {children}
    </section>
  );
}

/** Large lockup under the title. Everything is sized in em, so the root font size scales it as one piece. */
export function Tagline({ lead, big, rest }: { lead: string; big: string[]; rest: string[] }) {
  const lines = (items: string[]) =>
    items.map((t) => (
      <span key={t} className="block">
        {t}{" "}
      </span>
    ));
  return (
    <p className="grid w-max grid-cols-[auto_auto] items-baseline-last gap-x-[0.27em] whitespace-nowrap text-[9vw] font-semibold leading-[0.97] tracking-[-0.04em] [word-spacing:0.08em] md:text-[4.6vw]">
      <span className="col-span-2 text-[0.68em] leading-[1.15] text-muted">{lead} </span>
      <span className="font-bold">{lines(big)}</span>
      <span className="text-[0.68em] leading-[1.08] text-muted">{lines(rest)}</span>
    </p>
  );
}

/** Copy with **phrases** in the full text colour instead of the muted one. */
const highlight = (copy: string) =>
  copy.split("**").map((part, i) =>
    i % 2 ? (
      <span key={i} className="text-fg">
        {part}
      </span>
    ) : (
      part
    ),
  );

/** Heading on the left, supporting copy on the right. Wrap phrases of the copy in ** to highlight them. */
export function ChapterHeading({ heading, copy }: { heading: string; copy?: string | string[] }) {
  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-16">
      <Lines lines={[heading]} className="text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.045em] md:text-[5.3vw]" />
      {copy && (
        <FadeIn delay={0.15}>
          <div className="max-w-[38rem] space-y-6 text-lg leading-relaxed text-muted">
            {[copy].flat().map((t, i) => (
              <p key={i}>{highlight(t)}</p>
            ))}
          </div>
        </FadeIn>
      )}
    </div>
  );
}

/** Numbered rows: title on the left, description on the right. */
export function Notes({ notes, numbered = true }: { notes: Note[]; numbered?: boolean }) {
  return (
    <dl className="mt-16 md:mt-24">
      {notes.map((n, i) => (
        <FadeIn key={i} delay={i * 0.06} className="grid gap-4 border-t border-line py-8 md:grid-cols-2 md:gap-16">
          <dt className="flex items-baseline gap-5 text-2xl font-medium leading-tight tracking-[-0.02em] md:text-[2.1vw]">
            {numbered && <span className="kicker text-accent">{pad(i + 1)}</span>}
            {n.title}
          </dt>
          <dd className="max-w-[36rem] leading-relaxed text-muted md:text-[1.05rem]">{n.description}</dd>
        </FadeIn>
      ))}
    </dl>
  );
}

/** Numbered pipeline sitting on the thread (the thread detours along `data-thread-line`). */
export function Flow({ steps, caption, size = "lg" }: { steps: string[]; caption?: string; size?: "lg" | "sm" }) {
  return (
    <FadeIn className="mt-24 md:mt-32">
      <div className="relative">
        <div data-thread-line className="absolute inset-x-0 top-0 h-px max-md:hidden" />
        <ol className="grid gap-y-8 border-line max-md:border-l max-md:pl-6 md:grid-flow-col md:auto-cols-fr">
          {steps.map((s, i) => (
            <li key={i} className="relative md:pr-6">
              <span className="absolute -top-[5px] left-0 z-30 size-[10px] rounded-full border border-accent bg-bg max-md:-left-[29px] max-md:top-1.5" />
              <span className="kicker block pt-0 text-muted md:pt-8">{pad(i + 1)}</span>
              <strong className={`mt-2 block font-medium leading-tight tracking-[-0.03em] ${size === "lg" ? "text-3xl md:text-[2vw]" : "text-xl md:text-2xl"}`}>
                {s}
              </strong>
            </li>
          ))}
        </ol>
      </div>
      {caption && <p className="kicker mt-12 text-muted">{caption}</p>}
    </FadeIn>
  );
}
