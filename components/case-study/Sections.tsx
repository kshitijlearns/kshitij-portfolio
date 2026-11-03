import type { Decision, FlowNode, Journey, Metric, TitledText } from "@/content/types";
import { Reveal } from "../Reveal";
import { SectionLabel } from "../SectionLabel";

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/* Shared shell                                                        */
/* ------------------------------------------------------------------ */

/** A numbered case-study section: "03 / Define" label + big heading + content. */
export function StudySection({
  id,
  number,
  label,
  heading,
  children,
}: {
  id: string;
  number: number;
  label: string;
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="border-t border-line py-20 md:py-28">
      <Reveal>
        <SectionLabel number={number}>{label}</SectionLabel>
        <h2 id={`${id}-heading`} className="mt-6 max-w-[20ch] font-display text-4xl leading-[1] md:text-6xl">
          {heading}
        </h2>
      </Reveal>
      <div className="mt-12">{children}</div>
    </section>
  );
}

export function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <Reveal className="max-w-2xl space-y-6 text-lg leading-relaxed text-muted">
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

/** Grid of numbered cards (principles, learnings, journey features). */
export function NumberedCards({ items, columns = 3 }: { items: TitledText[]; columns?: 2 | 3 }) {
  return (
    <ol className={`grid gap-px overflow-hidden rounded-sm border border-line bg-line sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`}>
      {items.map((item, i) => (
        <Reveal as="li" key={i} delay={i * 0.06} className="flex flex-col gap-6 bg-bg p-6 md:p-8">
          <span className="label text-accent">{pad(i + 1)}</span>
          <div>
            <h3 className="font-display text-2xl leading-tight md:text-3xl">{item.title}</h3>
            <p className="mt-3 text-muted">{item.description}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

/** Horizontal pipeline of numbered steps joined by flowing connectors. Stacks on mobile. */
export function StepFlow({ steps }: { steps: (FlowNode | TitledText)[] }) {
  return (
    <ol className="flex flex-col gap-3 md:flex-row md:items-stretch md:gap-0">
      {steps.map((s, i) => {
        const title = "label" in s ? s.label : s.title;
        const body = "detail" in s ? s.detail : "description" in s ? s.description : undefined;
        return (
          <Reveal as="li" key={i} delay={i * 0.08} className="flex flex-1 flex-col md:flex-row md:items-center">
            <div className="flex-1 rounded-sm border border-line bg-surface p-5">
              <span className="label text-accent">{pad(i + 1)}</span>
              <p className="mt-4 font-display text-2xl leading-tight">{title}</p>
              {body && <p className="mt-2 text-sm text-muted">{body}</p>}
            </div>
            {i < steps.length - 1 && (
              <span aria-hidden="true" className="flex items-center justify-center text-muted md:w-10">
                <span className="flow-line hidden h-px w-full md:block" />
                <span className="label rotate-90 py-1 md:hidden">▸</span>
              </span>
            )}
          </Reveal>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* Section-specific blocks                                             */
/* ------------------------------------------------------------------ */

export function DecisionBlock({ decision, index }: { decision: Decision; index: number }) {
  const rows = [
    { label: "The thinking", text: decision.thinking },
    { label: "The decision", text: decision.decision },
    { label: "The result", text: decision.result },
  ];
  return (
    <Reveal as="li" className="border-t border-line py-10 first:border-t-0 first:pt-0">
      <div className="flex items-baseline gap-4">
        <span className="label text-accent">{pad(index + 1)}</span>
        <h3 className="font-display text-3xl leading-tight md:text-4xl">{decision.title}</h3>
      </div>
      <dl className="mt-8 grid gap-8 md:grid-cols-3">
        {rows.map((r, i) => (
          <div key={r.label} className={i === 1 ? "md:border-x md:border-line md:px-8" : ""}>
            <dt className={`label ${i === 1 ? "text-accent" : "text-muted"}`}>{r.label}</dt>
            <dd className="mt-3 leading-relaxed text-fg/85">{r.text}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}

export function JourneyBlock({ journey, index }: { journey: Journey; index: number }) {
  return (
    <div className="rounded-sm border border-line p-6 md:p-10">
      <Reveal>
        <p className="label text-muted">
          Journey <span className="text-accent">{pad(index + 1)}</span>
        </p>
        <h3 className="mt-4 font-display text-3xl leading-tight md:text-5xl">{journey.title}</h3>
        <p className="mt-4 max-w-2xl text-lg text-muted">{journey.intro}</p>
      </Reveal>
      <div className="mt-10">
        {journey.layout === "steps" ? (
          <StepFlow steps={journey.items} />
        ) : (
          <NumberedCards items={journey.items} columns={journey.items.length % 3 === 0 ? 3 : 2} />
        )}
      </div>
    </div>
  );
}

export function MetricCards({ metrics }: { metrics: Metric[] }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-3">
      {metrics.map((m, i) => (
        <Reveal as="li" key={i} delay={i * 0.08} className="bg-bg p-6 md:p-10">
          <p className="font-display text-7xl leading-none text-accent md:text-8xl">{m.value}</p>
          <p className="label mt-6 text-fg">{m.label}</p>
          <p className="mt-3 text-muted">{m.description}</p>
        </Reveal>
      ))}
    </ul>
  );
}
