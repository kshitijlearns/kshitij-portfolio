import type { Stakeholder } from "@/content/types";
import { STAKEHOLDERS } from "../thread/stakeholders";
import { Lines } from "../Lines";

/** Where each person sits across the page, in order: left, middle, right. */
const PLACE = ["md:mr-auto", "md:mx-auto", "md:ml-auto md:mr-[3vw]"];

/**
 * People the thread draws one after another as the page scrolls (see StudyThread). Each
 * person's texts show once their drawing is complete.
 */
export function Stakeholders({ heading, note, people }: { heading: string; note?: string; people: Stakeholder[] }) {
  return (
    <>
      <Lines lines={[heading]} className="max-w-[70rem] text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.045em] md:text-[5.3vw]" />
      {note && <p className="mt-4 text-xl font-medium tracking-[-0.02em] text-muted md:text-[1.9vw]">{note}</p>}
      <ul className="mt-[20svh] space-y-[16svh]">
        {people.map((p, i) => {
          const after = { "data-after-figure": p.figure };
          return (
            <li
              key={p.figure}
              className={`grid grid-cols-2 gap-x-6 max-md:pr-7 md:w-max md:grid-cols-[clamp(8rem,13vw,14rem)_auto_clamp(8rem,13vw,14rem)] md:gap-x-[2vw] ${PLACE[i % PLACE.length]}`}
            >
              <div
                data-figure={p.figure}
                role="img"
                aria-label={`Line drawing: ${p.name}`}
                className="mx-auto h-[min(56svh,88vw)] max-md:col-span-2 md:col-start-2 md:row-start-1 md:h-[min(62svh,42vw)]"
                style={{ aspectRatio: STAKEHOLDERS[p.figure].width }}
              />
              <p {...after} className="reveal text-[0.95rem] font-medium leading-snug max-md:mt-6 md:col-start-1 md:row-start-1 md:mb-[14%] md:self-end md:text-right md:text-[clamp(0.95rem,1.2vw,1.4rem)]">
                {p.left}
              </p>
              <p {...after} className="reveal text-[0.95rem] font-medium leading-snug max-md:mt-6 md:col-start-3 md:row-start-1 md:mt-[62%] md:self-start md:text-[clamp(0.95rem,1.2vw,1.4rem)]">
                {p.right}
              </p>
              <div {...after} className="reveal col-span-2 mt-8 [transition-delay:0.2s] md:col-start-2 md:col-span-1 md:mx-auto md:w-[21rem] md:text-center">
                <h3 className="text-3xl font-semibold leading-tight tracking-[-0.04em] md:text-[2.4vw]">{p.name}</h3>
                <p className="mt-2 leading-relaxed text-muted">{p.need}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
