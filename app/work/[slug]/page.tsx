import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNextProject, getProject, projects } from "@/content/projects";
import type { CaseStudy } from "@/content/types";
import { titleFit } from "@/components/titleFit";
import { FadeIn, Lines } from "@/components/Lines";
import { Stakeholders } from "@/components/study/Stakeholders";
import { Story, storyTheme } from "@/components/study/Story";
import { StudyThread } from "@/components/study/StudyThread";
import { Chapter, ChapterHeading, Flow, Notes, ProductMap, Tagline } from "@/components/study/Study";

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

export default async function CaseStudyPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const next = getNextProject(p.slug);
  const chapters = p.story?.length ?? 8;
  // Opposite of the last chapter, so the alternation carries on.
  const nextTheme = storyTheme(chapters);

  return (
    <article className="relative">
      <StudyThread />

      {/* ---------------------------------------------------------- Hero */}
      <header className="theme-light px-page pb-16 pt-32 md:pt-40">
        <p className="kicker text-muted">
          {p.number} / {p.category}
        </p>
        <div style={{ "--fit": titleFit(p.title) } as React.CSSProperties}>
          <Lines as="h1" nowrap lines={[p.title]} className="display mt-8 text-[calc(22vw*var(--fit))] uppercase leading-[0.84] tracking-[-0.07em] md:text-[13.3vw]" />
        </div>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-8">
          <FadeIn>
            {p.tagline ? <Tagline {...p.tagline} /> : <p className="max-w-[38rem] text-lg leading-relaxed text-muted">{p.summary}</p>}
          </FadeIn>
          <span className="kicker text-muted">{p.context ?? "Project study"}</span>
        </div>
      </header>

      {/* ------------------------------------------------------ Chapters */}
      {p.story ? <Story chapters={p.story} /> : <CaseStudyChapters p={p} />}

      {/* --------------------------------------------------- Next project */}
      <section aria-label="Next project" className={`theme-${nextTheme} px-page pb-10 pt-24 md:pt-32`}>
        <p className="kicker text-muted">{String(chapters + 2).padStart(2, "0")} / Next project</p>
        <Link href={`/work/${next.slug}`} style={{ "--fit": titleFit(next.title) } as React.CSSProperties} className="group mt-10 flex items-end justify-between gap-6 border-t border-line pt-8" data-cursor="Next">
          <Lines as="h2" nowrap lines={[next.title]} className="display text-[calc(18vw*var(--fit))] uppercase leading-[0.84] tracking-[-0.07em] transition-colors duration-500 group-hover:text-accent md:text-[10.5vw]" />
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

function CaseStudyChapters({ p }: { p: CaseStudy }) {
  return (
    <>
      <Chapter id="overview" number={2} label="Overview" theme="dark">
        <ChapterHeading heading={p.overview.heading} copy={p.overview.copy} />
      </Chapter>

      <Chapter id="problem" number={3} label="The problem" theme="light">
        {p.stakeholders ? (
          <Stakeholders {...p.stakeholders} />
        ) : (
          <>
            <Lines lines={[p.problem.heading]} className="max-w-[70rem] text-[2.8rem] font-semibold leading-[0.98] tracking-[-0.05em] md:text-[7.3vw]" />
            <FadeIn className="mt-12 md:ml-[50%]">
              <p className="max-w-[38rem] text-lg leading-relaxed text-muted">{p.problem.copy}</p>
            </FadeIn>
          </>
        )}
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
    </>
  );
}
