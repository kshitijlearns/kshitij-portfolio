import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNextProject, getProject, projects } from "@/content/projects";
import { FadeIn, Lines } from "@/components/Lines";
import { StudyThread } from "@/components/study/StudyThread";
import { Chapter, ChapterHeading, Flow, Notes, ProductMap } from "@/components/study/Study";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: project.title.toUpperCase(), description: project.summary };
}

/** "In this study" links → chapter ids. */
const CONTENTS = [
  ["Context", "overview"],
  ["Problem", "problem"],
  ["Define", "define"],
  ["Structure", "structure"],
  ["Decisions", "decisions"],
  ["Solution", "solution"],
  ["Outcome", "outcome"],
  ["Impact", "success"],
] as const;

export default async function CaseStudyPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = getNextProject(p.slug);

  return (
    <article className="relative">
      <StudyThread />

      {/* ---------------------------------------------------------- Hero */}
      <header className="theme-light px-page pb-16 pt-32 md:pt-40">
        <p className="kicker text-muted">
          {p.number} / {p.category}
        </p>
        <Lines as="h1" nowrap lines={[p.title]} className="display mt-8 text-[22vw] uppercase leading-[0.84] tracking-[-0.07em] md:text-[13.3vw]" />
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-8">
          <FadeIn>
            <p className="max-w-[52rem] text-[1.6rem] leading-[1.15] tracking-[-0.03em] md:text-[2.5vw]">{p.summary}</p>
          </FadeIn>
          <span className="kicker text-muted">Project study</span>
        </div>

        <div className="mt-20 md:mt-28">
          <ProductMap nodes={p.map.nodes} caption={p.map.caption} />
        </div>

        <FadeIn>
          <dl className="mt-20 grid gap-x-16 border-t border-line md:grid-cols-[1fr_1fr_1fr]">
            {[
              ["Role", p.meta.role, ""],
              ["Scope", p.meta.scope, "md:col-span-2"],
              ["Responsibilities", p.meta.responsibilities, "md:col-span-3"],
            ].map(([k, v, cls]) => (
              <div key={k} className={`border-b border-line py-6 ${cls}`}>
                <dt className="kicker text-muted">{k}</dt>
                <dd className="mt-2 text-[0.95rem]">{v}</dd>
              </div>
            ))}
          </dl>
        </FadeIn>

        <nav aria-label="In this study" className="mt-12 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <span className="kicker text-muted">In this study</span>
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            {CONTENTS.map(([label, id]) => (
              <li key={id}>
                <a href={`#${id}`} className="kicker link-underline flex min-h-11 items-center [background-size:0%_1px] hover:[background-size:100%_1px]">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {/* ------------------------------------------------------ Chapters */}
      <Chapter id="overview" number={2} label="Overview" theme="dark">
        <ChapterHeading heading={p.overview.heading} copy={p.overview.copy} />
      </Chapter>

      <Chapter id="problem" number={3} label="The problem" theme="light">
        <Lines lines={[p.problem.heading]} className="max-w-[70rem] text-[2.8rem] font-semibold leading-[0.98] tracking-[-0.05em] md:text-[7.3vw]" />
        <FadeIn className="mt-12 md:ml-[50%]">
          <p className="max-w-[38rem] text-lg leading-relaxed text-muted">{p.problem.copy}</p>
        </FadeIn>
      </Chapter>

      <Chapter id="define" number={4} label="Defining the product" theme="dark">
        <ChapterHeading heading={p.define.heading} copy={p.define.copy} />
        <Notes notes={p.define.notes} />
      </Chapter>

      <Chapter id="structure" number={5} label="Designing the system" theme="light">
        <ChapterHeading heading={p.structure.heading} copy={p.structure.copy} />
        <Flow steps={p.structure.steps} caption={p.structure.caption} />
      </Chapter>

      <Chapter id="decisions" number={6} label="Key product challenges" theme="dark">
        <ChapterHeading heading={p.decisions.heading} />
        {p.decisions.items.map((d, i) => (
          <div key={i} className="mt-20">
            <Lines as="h3" lines={[d.title]} className="max-w-[44rem] text-3xl font-semibold leading-tight tracking-[-0.04em] md:text-[3.5vw]" />
            <Notes
              notes={[
                { title: "The thinking", description: d.thinking },
                { title: "The decision", description: d.decision },
                { title: "The result", description: d.result },
              ]}
            />
          </div>
        ))}
      </Chapter>

      <Chapter id="solution" number={7} label="The solution" theme="light">
        <ChapterHeading heading={p.solution.heading} />
        {p.solution.journeys.map((j, i) => (
          <div key={i} className="mt-24 md:mt-32">
            <p className="kicker text-muted">Journey {String(i + 1).padStart(2, "0")}</p>
            <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-16">
              <Lines as="h3" lines={[j.title]} className="text-3xl font-semibold leading-tight tracking-[-0.04em] md:text-[3.5vw]" />
              <FadeIn delay={0.15}>
                <p className="max-w-[38rem] text-lg leading-relaxed text-muted">{j.copy}</p>
              </FadeIn>
            </div>
            {j.flow && <Flow steps={j.flow.steps} caption={j.flow.caption} size="sm" />}
            {j.notes && <Notes notes={j.notes} />}
          </div>
        ))}
      </Chapter>

      <Chapter id="outcome" number={8} label="Outcome & impact" theme="dark">
        <ChapterHeading heading={p.outcome.heading} copy={p.outcome.copy} />
        <Notes notes={p.outcome.notes} />
      </Chapter>

      <Chapter id="success" number={9} label="Success criteria" theme="light">
        <ChapterHeading heading={p.success.heading} copy={p.success.copy} />
        <dl className="mt-20 grid gap-12 border-t border-line pt-10 md:grid-cols-3 md:gap-10">
          {p.success.metrics.map((m, i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <dt className="kicker text-muted">{m.label}</dt>
              <dd className="mt-6">
                <strong className="display block text-7xl font-bold tracking-[-0.06em] text-accent md:text-[5.5vw]">{m.value}</strong>
                <p className="mt-5 max-w-[24rem] leading-relaxed text-muted">{m.description}</p>
              </dd>
            </FadeIn>
          ))}
        </dl>
      </Chapter>

      {/* --------------------------------------------------- Next project */}
      <section aria-label="Next project" className="theme-dark px-page pb-10 pt-24 md:pt-32">
        <p className="kicker text-muted">10 / Next project</p>
        <Link href={`/work/${next.slug}`} className="group mt-10 flex items-end justify-between gap-6 border-t border-line pt-8" data-cursor="Next">
          <Lines as="h2" nowrap lines={[next.title]} className="display text-[18vw] uppercase leading-[0.84] tracking-[-0.07em] transition-colors duration-500 group-hover:text-accent md:text-[10.5vw]" />
          <span aria-hidden="true" className="mb-[1vw] text-[12vw] font-light leading-none transition-transform duration-500 group-hover:-translate-y-2 group-hover:translate-x-2 md:text-[6.8vw]">
            ↗
          </span>
        </Link>
        <p className="mt-6 text-xl tracking-[-0.02em] md:text-2xl">{next.statement}</p>
        <div className="mt-20">
          <ProductMap nodes={next.map.nodes} small />
        </div>
        <div className="mt-20 flex items-center justify-between border-t border-line pt-6">
          <span className="kicker text-muted">The thread continues</span>
          <Link href="/#projects" className="kicker link-underline [background-size:0%_1px] hover:[background-size:100%_1px]">
            All projects
          </Link>
        </div>
      </section>
    </article>
  );
}
