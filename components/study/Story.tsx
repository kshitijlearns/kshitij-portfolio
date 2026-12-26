import Image from "next/image";
import type { StoryChapter } from "@/content/types";
import { FadeIn } from "../Lines";
import { Chapter, ChapterHeading, Flow, Notes } from "./Study";
import { Video } from "./Video";

/** Theme of the n-th chapter (0-based): they alternate, starting dark under the light hero. */
export const storyTheme = (i: number) => (i % 2 ? "light" : "dark");

/** A project told in its own chapters (`story` in the project file) instead of the standard case study. */
export function Story({ chapters }: { chapters: StoryChapter[] }) {
  return chapters.map((c, i) => (
    <Chapter key={c.id} id={c.id} number={i + 2} label={c.label} theme={storyTheme(i)}>
      <ChapterHeading heading={c.heading} copy={c.copy} />
      {c.video && (
        <FadeIn className="mt-16 md:mt-24">
          <Video {...c.video} />
        </FadeIn>
      )}
      {c.flow && <Flow {...c.flow} />}
      {c.notes && <Notes notes={c.notes} />}
      {c.shots && (
        <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-2 md:gap-6">
          {c.shots.map((s, k) => (
            <li key={s.src}>
              <FadeIn delay={(k % 2) * 0.08}>
                <Image src={s.src} alt={s.alt} width={1600} height={900} sizes="(min-width: 768px) 47vw, 92vw" className="h-auto w-full border border-line" />
              </FadeIn>
            </li>
          ))}
        </ul>
      )}
      {c.builtWith && (
        <p className="kicker flex flex-wrap items-center gap-3 border-t border-line pt-8">
          <span className="mr-3 text-muted">Built with</span>
          {c.builtWith.map((t) => (
            <span key={t} className="border border-current px-3 py-2">
              {t}
            </span>
          ))}
        </p>
      )}
      {c.links && (
        <p className="flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-line pt-8">
          <span className="kicker text-muted">Try it out</span>
          {c.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="kicker link-underline py-1">
              {l.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </p>
      )}
    </Chapter>
  ));
}
