import Image from "next/image";
import { site } from "@/content/site";
import { projects } from "@/content/projects";
import { Reveal } from "@/components/Reveal";
import { Rise } from "@/components/Rise";
import { SectionLabel } from "@/components/SectionLabel";
import { ProjectList } from "@/components/ProjectList";

export default function HomePage() {
  const { hero, capabilities, about, contact } = site;

  return (
    <>
      {/* ---------------------------------------------------------- Hero */}
      <section aria-labelledby="hero-heading" className="container-page flex min-h-[100svh] flex-col justify-end pb-16 pt-32 md:pb-24">
        <Rise>
          <p className="label mb-8 text-muted">{hero.eyebrow}</p>
        </Rise>
        <Rise delay={0.1}>
          <h1
            id="hero-heading"
            className="max-w-[18ch] font-display text-[clamp(3rem,9vw,9.5rem)] leading-[0.9] tracking-[-0.02em] text-fg"
          >
            {hero.headline}
          </h1>
        </Rise>
        <Rise delay={0.25} className="mt-12 grid gap-8 border-t border-line pt-8 md:grid-cols-[1fr_1fr]">
          <p className="label text-muted">
            <span className="text-accent">●</span> {site.name} — {site.role}
          </p>
          <p className="max-w-xl text-lg leading-relaxed text-muted md:text-xl">{hero.subline}</p>
        </Rise>
      </section>

      {/* -------------------------------------------------- Capabilities */}
      <section id="capabilities" aria-labelledby="capabilities-heading" className="container-page py-24 md:py-40">
        <div className="grid gap-12 md:grid-cols-[1fr_2fr]">
          <Reveal>
            <SectionLabel number={1}>Capabilities</SectionLabel>
            <h2 id="capabilities-heading" className="mt-6 font-display text-5xl leading-none md:text-6xl">
              {capabilities.heading}
            </h2>
          </Reveal>
          <ol className="border-t border-line">
            {capabilities.items.map((item, i) => (
              <Reveal as="li" key={i} delay={i * 0.05} className="grid grid-cols-[3rem_1fr] gap-4 border-b border-line py-6 md:grid-cols-[4rem_1fr_1fr] md:py-8">
                <span className="label pt-2 text-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-display text-3xl leading-tight md:text-4xl">{item.title}</h3>
                <p className="col-start-2 text-muted md:col-start-auto md:pt-2">{item.description}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ------------------------------------------------------ Projects */}
      <section id="projects" aria-labelledby="projects-heading" className="container-page py-24 md:py-40">
        <Reveal className="mb-16 flex flex-wrap items-end justify-between gap-8">
          <div>
            <SectionLabel number={2}>Projects</SectionLabel>
            <h2 id="projects-heading" className="mt-6 font-display text-5xl leading-none md:text-7xl">
              {site.projects.heading}
            </h2>
          </div>
          <p className="max-w-sm text-muted">{site.projects.intro}</p>
        </Reveal>
        <Reveal>
          <ProjectList projects={projects} />
        </Reveal>
      </section>

      {/* --------------------------------------------------------- About */}
      <section id="about" aria-labelledby="about-heading" className="container-page py-24 md:py-40">
        <div className="grid gap-12 md:grid-cols-[1fr_2fr] md:gap-16">
          <Reveal>
            <SectionLabel number={3}>About</SectionLabel>
            <div className="mt-8 aspect-[4/5] w-full max-w-sm overflow-hidden rounded-sm border border-line bg-surface">
              {about.photo ? (
                <Image
                  src={about.photo.src}
                  alt={about.photo.alt}
                  width={about.photo.width}
                  height={about.photo.height}
                  className="h-full w-full object-cover grayscale"
                />
              ) : (
                <div className="label flex h-full items-center justify-center text-muted">[Photo]</div>
              )}
            </div>
          </Reveal>
          <div>
            <Reveal>
              <h2 id="about-heading" className="font-display text-5xl leading-[0.95] md:text-7xl">
                {about.heading}
              </h2>
            </Reveal>
            <Reveal delay={0.1} className="mt-10 max-w-2xl space-y-6 text-lg leading-relaxed text-muted">
              {about.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </Reveal>
            <Reveal delay={0.2}>
              <dl className="mt-12 grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
                {about.facts.map((f) => (
                  <div key={f.label}>
                    <dt className="label text-muted">{f.label}</dt>
                    <dd className="mt-2 text-fg">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Contact */}
      <section id="contact" aria-labelledby="contact-heading" className="container-page py-24 md:py-40">
        <Reveal>
          <SectionLabel number={4}>Contact</SectionLabel>
          <h2 id="contact-heading" className="mt-8 max-w-[16ch] font-display text-[clamp(3rem,8vw,8rem)] leading-[0.9]">
            {contact.heading}
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="mt-12 grid gap-10 border-t border-line pt-10 md:grid-cols-2">
          <div>
            <p className="max-w-md text-lg text-muted">{contact.statement}</p>
            <a
              href={`mailto:${contact.email}`}
              className="mt-8 inline-block font-display text-3xl text-fg underline decoration-line decoration-1 underline-offset-8 transition-colors hover:text-accent hover:decoration-accent md:text-5xl"
            >
              {contact.email}
            </a>
          </div>
          <ul className="md:justify-self-end">
            {contact.socials.map((s) => (
              <li key={s.label} className="border-b border-line">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="label flex min-w-64 items-center justify-between gap-8 py-4 text-fg transition-colors hover:text-accent"
                >
                  {s.label}
                  <span aria-hidden="true">↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  );
}
