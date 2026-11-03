import type { Project } from "../types";
import { loremStudy } from "./_lorem";

export const projectSix: Project = {
  ...loremStudy,
  slug: "adipiscing",
  number: "06",
  title: "Adipisc",
  category: "Magna Aliqua",
  statement: "From lorem ipsum to dolor sit amet.",
  theme: "dark",
  world: "dashboard",
  map: {
    nodes: [
      { kind: "source", title: "Lorem ipsum" },
      { kind: "list", title: "Dolor sit amet", rows: ["Lorem", "Ipsum", "Dolor"] },
      { kind: "page", title: "Consectetur" },
    ],
    caption: "Product map / lorem ipsum + dolor sit amet",
  },
};
