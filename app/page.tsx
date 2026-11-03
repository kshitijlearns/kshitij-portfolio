import { site } from "@/content/site";
import { projects } from "@/content/projects";
import { HomeThread } from "@/components/thread/HomeThread";
import { About, Capabilities, Contact, Hero, Practice, ProjectWorld } from "@/components/home/Sections";

export default function HomePage() {
  return (
    <HomeThread>
      <Hero hero={site.hero} />
      <Practice practice={site.practice} />
      <Capabilities capabilities={site.capabilities} />
      <div id="projects" aria-label="Projects">
        {projects.map((p, i) => (
          <ProjectWorld key={p.slug} project={p} index={i} />
        ))}
      </div>
      <About about={site.about} name={site.name} />
      <Contact contact={site.contact} />
    </HomeThread>
  );
}
