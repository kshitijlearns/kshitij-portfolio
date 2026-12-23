import type { Stakeholder } from "@/content/types";
import { STAKEHOLDERS } from "../thread/stakeholders";
import { Lines } from "../Lines";

/**
 * People the thread draws one after another as the page scrolls (see StudyThread), zigzagging
 * down the page: first drawing on the right, next on the left, and so on, with that person's
 * texts on the other side. The texts show once the drawing is complete.
 */
export function Stakeholders({ heading, note, people }: { heading: string; note?: string; people: Stakeholder[] }) {
  return (
    <>
      <div data-figure-title>
        <Lines lines={[heading]} className="text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.045em] md:max-w-[59.5vw] md:text-[5.3vw]" />
      </div>
      {note && <p className="mt-4 text-xl font-medium tracking-[-0.02em] text-muted md:text-[1.9vw]">{note}</p>}
      <ul className="mt-[20svh] space-y-[16svh] md:-mt-[3.4vw] md:space-y-[7svh]">
        {people.map((p, i) => {
          const after = { "data-after-figure": p.figure };
          const right = i % 2 === 0;
          return (
            <li key={p.figure} className="grid gap-x-[5vw] max-md:pr-7 md:grid-cols-2">
              <div
                data-figure={p.figure}
                role="img"
                aria-label={`Line drawing: ${p.name}`}
                className={`mx-auto h-[min(56svh,88vw)] md:row-start-1 md:h-[min(57svh,42vw)] ${right ? "md:col-start-2" : "md:col-start-1"}`}
                style={{ aspectRatio: STAKEHOLDERS[p.figure].width }}
              />
              <div {...after} className={`reveal mt-8 md:row-start-2 md:mx-auto md:w-[min(21rem,100%)] md:text-center ${right ? "md:col-start-2" : "md:col-start-1"}`}>
                <h3 className="text-3xl font-semibold leading-tight tracking-[-0.04em] md:text-[2.4vw]">{p.name}</h3>
                <p className="mt-2 leading-relaxed text-muted">{p.need}</p>
              </div>
              <dl {...after} className={`reveal mt-10 space-y-8 [transition-delay:0.2s] md:row-start-1 md:mt-0 md:max-w-[42rem] md:self-center ${right ? "md:col-start-1" : "md:col-start-2"}`}>
                {p.pains.map((pain) => (
                  <div key={pain.title}>
                    <dt className="text-xl font-semibold leading-snug tracking-[-0.02em] md:text-[clamp(1.15rem,1.55vw,1.8rem)]">{pain.title}</dt>
                    <dd className="mt-2 md:max-w-[34rem] leading-relaxed text-muted md:text-[clamp(0.95rem,1.05vw,1.2rem)]">{pain.copy}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </>
  );
}
