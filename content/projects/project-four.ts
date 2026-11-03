import type { Project } from "../types";
import { loremStudy } from "./_lorem";

export const projectFour: Project = {
  ...loremStudy,
  slug: "sitamet",
  number: "04",
  title: "Sitamet",
  category: "Sed Eiusmod",
  statement: "Lorem ipsum documents become dolor sit amet in seconds.",
  theme: "dark",
  world: "documents",
  map: {
    nodes: [
      { kind: "source", title: "Lorem ipsum" },
      { kind: "list", title: "Dolor sit amet", rows: ["Lorem", "Ipsum", "Dolor"] },
      { kind: "page", title: "Consectetur" },
    ],
    caption: "Product map / lorem ipsum + dolor sit amet",
  },
};
