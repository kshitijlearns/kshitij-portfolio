import type { Project } from "../types";
import { loremStudy } from "./_lorem";

export const projectThree: Project = {
  ...loremStudy,
  slug: "dolor",
  number: "03",
  title: "Dolor",
  category: "Amet Elit",
  statement: "A dolor sit platform for lorem, ipsum and consectetur programs.",
  theme: "light",
  world: "receipts",
  map: {
    nodes: [
      { kind: "source", title: "Lorem ipsum" },
      { kind: "list", title: "Dolor sit amet", rows: ["Lorem", "Ipsum", "Dolor"] },
      { kind: "page", title: "Consectetur" },
    ],
    caption: "Product map / lorem ipsum + dolor sit amet",
  },
};
