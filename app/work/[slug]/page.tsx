import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNextProject, getProject, projects } from "@/content/projects";
import { FlowDiagram } from "@/components/FlowDiagram";
import { Reveal } from "@/components/Reveal";
import { Rise } from "@/components/Rise";
import { SectionLabel } from "@/components/SectionLabel";
import { StudyNav, type StudySection as NavItem } from "@/components/case-study/StudyNav";
import {
  DecisionBlock,
  JourneyBlock,
  MetricCards,
  NumberedCards,
  Prose,
  StepFlow,
  StudySection,
} from "@/components/case-study/Sections";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return { title: project.title, description: project.summary };
}

/** Section order for both the page and the "In this study" nav. */
const SECTIONS: NavItem[] = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "define", label: "Define" },
  { id: "structure", label: "Structure" },
  { id: "decisions", label: "Key decisions" },
  { id: "solution", label: "Solution" },
  { id: "outcome", label: "Outcome & impact" },
  { id: "success", label: "Success criteria" },
];
const num = (id: string) => SECTIONS.findIndex((s) => s.id === id) + 1;
const navLabel = (id: string) => SECTIONS.find((s) => s.id === id)!.label;

export default async function CaseStudyPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const next = getNextProject(project.slug);
  const p = project;

  return (
    <article>
      {/* ---------------------------------------------------------- Hero */}
      <header className="container-page pb-16 pt-36 md:pb-24 md:pt-48">
        <Rise className="flex flex-wrap items-center justify-between gap-4">
          <SectionLabel number={p.number}>{p.category}</SectionLabel>
          <span className="label rounded-full border border-accent px-3 py-1.5 text-accent">Project study</span>
        </Rise>
        <Rise delay={0.1}>
          <h1 className="mt-10 max-w-[14ch] font-display text-[clamp(3.25rem,10vw,10rem)] leading-[0.88] tracking-[-0.02em]">
            {p.title}
          </h1>
        </Rise>
        <Rise delay={0.2}>
          <p className="mt-10 max-w-2xl text-xl leading-relaxed text-muted md:text-2xl">{p.summary}</p>
        </Rise>
      </header>

      {/* ------------------------------------------- Animated product map */}
      <Rise delay={0.3}>
        <FlowDiagram nodes={p.diagram} label={`${p.title} product map`} />
      </Rise>

      {/* ------------------------------------------------------ Meta row */}
      <Reveal className="container-page">
        <dl className="grid gap-8 py-12 md:grid-cols-[1fr_1fr_2fr] md:py-16">
          <div>
            <dt className="label text-muted">Role</dt>
            <dd className="mt-3 text-lg">{p.meta.role}</dd>
          </div>
          <div>
            <dt className="label text-muted">Scope</dt>
            <dd className="mt-3 text-lg">{p.meta.scope}</dd>
          </div>
          <div>
            <dt className="label text-muted">Responsibilities</dt>
            <dd className="mt-3">
              <ul className="flex flex-wrap gap-2">
                {p.meta.responsibilities.map((r, i) => (
                  <li key={i} className="rounded-full border border-line px-3 py-1 text-sm">
                    {r}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </Reveal>

      {/* ---------------------------------------- Body + sticky side nav */}
      <div className="container-page grid gap-12 lg:grid-cols-[14rem_1fr] lg:gap-20">
        <aside className="hidden lg:block">
          <StudyNav sections={SECTIONS} />
        </aside>

        <div className="min-w-0">
          <StudySection id="overview" number={num("overview")} label={navLabel("overview")} heading={p.overview.heading}>
            <Prose paragraphs={p.overview.body} />
          </StudySection>

          <StudySection id="problem" number={num("problem")} label={navLabel("problem")} heading={p.problem.heading}>
            <Prose paragraphs={p.problem.body} />
          </StudySection>

          <StudySection id="define" number={num("define")} label={navLabel("define")} heading={p.define.heading}>
            <Prose paragraphs={[p.define.intro]} />
            <div className="mt-12">
              <NumberedCards items={p.define.principles} />
            </div>
          </StudySection>

          <StudySection id="structure" number={num("structure")} label={navLabel("structure")} heading={p.structure.heading}>
            <Prose paragraphs={[p.structure.intro]} />
            <div className="mt-12">
              <StepFlow steps={p.structure.steps} />
            </div>
            <Reveal>
              <p className="label mt-8 border-t border-line pt-4 text-muted">
                <span className="text-accent">↳</span> {p.structure.caption}
              </p>
            </Reveal>
          </StudySection>

          <StudySection id="decisions" number={num("decisions")} label={navLabel("decisions")} heading={p.decisions.heading}>
            <ol>
              {p.decisions.items.map((d, i) => (
                <DecisionBlock key={i} decision={d} index={i} />
              ))}
            </ol>
          </StudySection>

          <StudySection id="solution" number={num("solution")} label={navLabel("solution")} heading={p.solution.heading}>
            <div className="space-y-8">
              {p.solution.journeys.map((j, i) => (
                <JourneyBlock key={i} journey={j} index={i} />
              ))}
            </div>
          </StudySection>

          <StudySection id="outcome" number={num("outcome")} label={navLabel("outcome")} heading={p.outcome.heading}>
            <Prose paragraphs={p.outcome.body} />
            <Reveal>
              <p className="label mb-6 mt-14 text-muted">Learnings</p>
            </Reveal>
            <NumberedCards items={p.outcome.learnings} />
          </StudySection>

          <StudySection id="success" number={num("success")} label={navLabel("success")} heading={p.success.heading}>
            <MetricCards metrics={p.success.metrics} />
          </StudySection>
        </div>
      </div>

      {/* --------------------------------------------------- Next project */}
      <section aria-label="Next project" className="mt-16 border-t border-line">
        <Link
          href={`/work/${next.slug}`}
          aria-label={`Next project: ${next.title}`}
          className="group block pt-16 outline-offset-[-4px] md:pt-24">
          <div className="container-page">
            <p className="label text-muted">
              Next project <span className="text-accent">→</span>
            </p>
            <div className="mt-8 flex flex-wrap items-end justify-between gap-8">
              <h2 className="max-w-[14ch] font-display text-[clamp(3rem,9vw,9rem)] leading-[0.88] transition-colors duration-500 group-hover:text-accent">
                {next.title}
              </h2>
              <span
                aria-hidden="true"
                className="flex size-20 items-center justify-center rounded-full border border-line text-3xl transition-all duration-500 group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-fg md:size-28"
              >
                ↗
              </span>
            </div>
            <p className="label mb-12 mt-6 text-muted">
              {next.number} / {next.category}
            </p>
          </div>
          <div aria-hidden="true">
            <FlowDiagram nodes={next.diagram} label={`${next.title} product map`} size="md" />
          </div>
        </Link>
      </section>
    </article>
  );
}
